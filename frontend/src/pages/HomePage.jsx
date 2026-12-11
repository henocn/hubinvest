import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, MapPin, MessageCircleQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api, resolveAssetUrl } from '../lib/api';
import { publicErrorMessage } from '../lib/public-error';
import { useSiteSettings } from '../lib/settings';
import LiveQuestionDialog from '../components/LiveQuestionDialog';
import DayTimeline from '../components/DayTimeline';
import HomeServices from '../components/HomeServices';
import HomeStandsReel from '../components/HomeStandsReel';
import HomePlay from '../components/HomePlay';
import Reveal from '../components/Reveal';

const HUB_TIME_ZONE = 'Africa/Lome';

// Renvoie l'heure actuelle et la rafraîchit chaque minute pour suivre l'avancement du programme.
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

// Prépare les formats de date et d'heure du Hub dans la langue choisie.
function useHubFormats(language) {
  const locale = language?.startsWith('en') ? 'en-GB' : 'fr-FR';
  return {
    day: new Intl.DateTimeFormat(locale, { timeZone: HUB_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' }),
    weekday: new Intl.DateTimeFormat(locale, { timeZone: HUB_TIME_ZONE, weekday: 'long', day: 'numeric' }),
    time: new Intl.DateTimeFormat(locale, { timeZone: HUB_TIME_ZONE, hour: '2-digit', minute: '2-digit' }),
  };
}

// Indique si un élément du programme est terminé, en cours ou à venir. Sans heure de fin, il dure 45 minutes, comme
// dans « Aujourd'hui au Hub » (sinon il passait pour terminé dès son début et le bouton « Poser une question » manquait).
const DEFAULT_DURATION = 45 * 60_000;
function eventState(event, now) {
  const start = new Date(event.startsAt).getTime();
  if (now < start) return 'next';
  const end = event.endsAt ? new Date(event.endsAt).getTime() : start + DEFAULT_DURATION;
  return now < end ? 'live' : 'done';
}

// Questions ouvertes pendant un direct (Studio, prise de parole, temps fort), comme côté serveur :
// jusqu'à 10 minutes après la fin, ou 2 heures après le début s'il n'y a pas d'heure de fin.
const LIVE_QUESTION_TYPES = new Set(['studio', 'talk', 'highlight']);
const acceptsQuestions = (event, now) => {
  if (!LIVE_QUESTION_TYPES.has(event.type)) return false;
  const start = new Date(event.startsAt).getTime();
  const end = event.endsAt ? new Date(event.endsAt).getTime() + 10 * 60_000 : start + 2 * 60 * 60_000;
  return now >= start && now <= end;
};

// Signature écrite à la machine, en majuscules et en boucle : écrite lettre par lettre en 2 s, affichée 6 s, effacée
// en 1 s, puis réécrite. Le reste de la phrase est là mais invisible, pour que le bandeau ne change jamais de hauteur. Les lecteurs
// d'écran lisent la phrase entière ; si l'appareil limite les animations, elle reste simplement affichée.
const TYPE_MS = 2000;
const HOLD_MS = 6000;
const ERASE_MS = 1000;
const GAP_MS = 500;
function TypedSignature({ lead, rest }) {
  const text = `${lead} ${rest}`;
  const [count, setCount] = useState(text.length);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const cycle = TYPE_MS + HOLD_MS + ERASE_MS + GAP_MS;
    const start = performance.now();
    let frame = 0;
    const step = (now) => {
      const at = (now - start) % cycle;
      let shown;
      if (at < TYPE_MS) shown = Math.ceil((at / TYPE_MS) * text.length);
      else if (at < TYPE_MS + HOLD_MS) shown = text.length;
      else if (at < TYPE_MS + HOLD_MS + ERASE_MS) shown = Math.floor((1 - (at - TYPE_MS - HOLD_MS) / ERASE_MS) * text.length);
      else shown = 0;
      setCount((current) => (current === shown ? current : shown));
      frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [text]);

  const leadShown = Math.min(count, lead.length);
  const restShown = Math.max(0, count - lead.length - 1);
  return (
    <h1 className="typed-signature" aria-label={text}>
      <span aria-hidden="true">
        <em className="accroche">{lead.slice(0, leadShown)}{count <= lead.length && <span className="typed-caret" />}<span className="typed-ghost">{lead.slice(leadShown)}</span></em>
        {count > lead.length ? ' ' : <span className="typed-ghost"> </span>}
        {rest.slice(0, restShown)}
        {count > lead.length && <span className="typed-caret" />}
        <span className="typed-ghost">{rest.slice(restShown)}</span>
      </span>
    </h1>
  );
}

// Bouton « Poser une question » avec sa fenêtre, partagé par le bandeau et la grille.
function AskButton({ event, className }) {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button className={className} type="button" onClick={() => setAsking(true)}>
        <MessageCircleQuestion size={18} aria-hidden="true" />
        {t('live.ask')}
      </button>
      {asking && <LiveQuestionDialog event={event} onClose={() => setAsking(false)} />}
    </>
  );
}

// Bandeau d'ouverture : la date, et ce qui se passe maintenant (ou juste après) en grand, comme à l'entrée d'un festival.
function HomeHero({ data, formats, now }) {
  const { t } = useTranslation();
  const settings = useSiteSettings();
  const today = data?.today || [];
  // Un rendez-vous « Ce soir » (heure pas encore connue) n'est mis en avant qu'une fois les rendez-vous à heure fixe passés.
  const timed = today.filter((event) => !event.timeToBeAnnounced);
  const live = timed.find((event) => eventState(event, now) === 'live');
  const next = timed.find((event) => eventState(event, now) === 'next');
  const featured = live || next || today.find((event) => event.timeToBeAnnounced);
  const location = featured && (featured.location || featured.occupant?.standLabel);

  return (
    <section className="home-hero">
      <div className="public-container">
        <div className="home-hero-heading">
          <p className="home-hero-date">{formats.day.format(data ? new Date(data.date) : new Date(now))}</p>
          <TypedSignature lead={t('home.signatureLead')} rest={t('home.signatureRest')} />
        </div>
        <nav className="home-hero-actions" aria-label={t('home.actions')}>
          {/* Un seul bouton : la page des guichets propose le rendez-vous ou le rappel. */}
          <Link className="button button-primary home-hero-guichet neon-button" to="/guichets"><BriefcaseBusiness size={18} aria-hidden="true" />{t('home.guichet')}</Link>
        </nav>
        {featured && (
          <div className={`home-hero-now${live ? ' is-live' : ''}`}>
            <span className="home-hero-label">
              {live ? t('home.now') : featured.timeToBeAnnounced ? t('program.tonight') : t('home.next')}
              <span>{featured.timeToBeAnnounced ? t('program.tba') : <>{formats.time.format(new Date(featured.startsAt))}{featured.endsAt && ` – ${formats.time.format(new Date(featured.endsAt))}`}</>}</span>
            </span>
            <strong>{featured.title}</strong>
            <span className="home-hero-meta">
              {[t(`program.types.${featured.type}`), location, featured.occupant?.name].filter(Boolean).join(' · ')}
            </span>
            {live && settings.liveQuestionsOpen !== false && acceptsQuestions(live, now) && <AskButton event={live} className="home-hero-ask" />}
          </div>
        )}
      </div>
      <HomeStandsReel />
    </section>
  );
}

// Stand à l'affiche du jour, sans écrire « À l'affiche » : une grande carte (photo du stand, logo, nom, activité,
// emplacement) qu'un reflet traverse régulièrement et qu'une étoile signale ; toute la carte mène à sa fiche. Photo et
// informations restent séparées (rien n'est posé sur la photo).
function SpotlightCard({ spotlight }) {
  const { t } = useTranslation();
  const { occupant } = spotlight;
  const location = spotlight.location || occupant.standLabel;
  const cover = occupant.coverImageUrl || occupant.logoUrl;
  return (
    <Link className="home-spotlight" to={`/stands/${occupant.slug}`} aria-label={`${t('home.spotlight')} : ${occupant.name}`}>
      <span className={`home-spotlight-photo${occupant.coverImageUrl ? '' : ' is-logo'}`}>
        {cover ? <img src={resolveAssetUrl(cover)} alt="" /> : <span aria-hidden="true">{occupant.name.slice(0, 1)}</span>}
      </span>
      <span className="home-spotlight-body">
        <svg className="home-spotlight-star" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <path className="home-spotlight-rays" d="M24 1v7M24 40v7M1 24h7M40 24h7M7.7 7.7l5 5M35.3 35.3l5 5M7.7 40.3l5-5M35.3 12.7l5-5" stroke="#ffcf15" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 11l3.9 8.1 8.9 1.2-6.5 6.2 1.6 8.8L24 31.1l-7.9 4.2 1.6-8.8-6.5-6.2 8.9-1.2z" fill="#ffcf15" stroke="#0f1822" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
        <span className="home-spotlight-brand">
          {occupant.logoUrl && occupant.coverImageUrl && <img className="home-spotlight-logo" src={resolveAssetUrl(occupant.logoUrl)} alt="" />}
          <strong>{occupant.name}</strong>
        </span>
        {occupant.activity && <span className="home-spotlight-activity">{occupant.activity}</span>}
        {location && <span className="home-spotlight-place"><MapPin size={15} aria-hidden="true" />{location}</span>}
      </span>
    </Link>
  );
}

// Un rendez-vous à venir : même bloc de couleur que dans la grille du jour, avec son jour en tête.
function UpcomingBlock({ event, formats, tonight = false }) {
  const { t } = useTranslation();
  const location = event.location || event.occupant?.standLabel;
  return (
    <li className={`day-block is-static type-${event.type}`}>
      <span className="upcoming-day">{tonight ? t('program.tonight') : formats.weekday.format(new Date(event.startsAt))}</span>
      <span className="day-block-time">
        {event.timeToBeAnnounced ? (tonight ? t('program.tba') : t('program.evening')) : formats.time.format(new Date(event.startsAt))}
        {!event.timeToBeAnnounced && event.endsAt && `–${formats.time.format(new Date(event.endsAt))}`}
        <span className="day-block-type"> · {t(`program.types.${event.type}`)}</span>
      </span>
      <strong>{event.title}</strong>
      {(location || event.occupant) && (
        <span className="day-block-meta">
          {location}
          {location && event.occupant && ' · '}
          {event.occupant && <Link to={`/stands/${event.occupant.slug}`}>{event.occupant.name}</Link>}
        </span>
      )}
    </li>
  );
}

// Programme du jour : la grille horaire de la journée, puis les rendez-vous « Ce soir » dont l'heure n'est pas encore connue.
function TodaySchedule({ events, formats, now }) {
  const { t } = useTranslation();
  const timed = events.filter((event) => !event.timeToBeAnnounced);
  const tonight = events.filter((event) => event.timeToBeAnnounced);
  return (
    <section className="home-schedule" aria-labelledby="home-today-title">
      <h2 id="home-today-title">{t('home.today')}</h2>
      {timed.length > 0 && <DayTimeline events={timed} formats={formats} now={now} />}
      {tonight.length > 0 && (
        <ol className="tonight-list">
          {tonight.map((event) => <UpcomingBlock key={event.id} event={event} formats={formats} tonight />)}
        </ol>
      )}
      {events.length === 0 && <p className="home-schedule-empty">{t('home.noToday')}</p>}
    </section>
  );
}

// À venir : une bande qui défile d'elle-même (une carte toutes les 4 s, retour au début à la fin), qu'on fait aussi glisser
// au doigt ; elle s'arrête dès qu'on la touche ou qu'on la survole. Si l'appareil limite les animations, elle reste immobile.
function UpcomingSchedule({ events, formats }) {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const [held, setHeld] = useState(false);
  const release = useRef(0);

  useEffect(() => {
    if (held || events.length < 2 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      const card = track?.firstElementChild;
      if (!card || document.hidden) return;
      const step = card.getBoundingClientRect().width + 10;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + step, behavior: 'smooth' });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [events.length, held]);
  useEffect(() => () => window.clearTimeout(release.current), []);

  const hold = () => { window.clearTimeout(release.current); setHeld(true); };
  const letGo = () => { window.clearTimeout(release.current); release.current = window.setTimeout(() => setHeld(false), 5000); };

  return (
    <section className="home-schedule is-upcoming" aria-labelledby="home-upcoming-title">
      <h2 id="home-upcoming-title">{t('home.upcoming')}</h2>
      <ol className="upcoming-track" ref={trackRef} onPointerDown={hold} onPointerUp={letGo} onPointerCancel={letGo} onMouseEnter={hold} onMouseLeave={letGo} onFocus={hold} onBlur={letGo}>
        {events.map((event) => <UpcomingBlock event={event} formats={formats} key={event.id} />)}
      </ol>
    </section>
  );
}

// Page d'accueil (document v4, M1) : le bandeau (signature, guichet, ce qui se passe maintenant, les stands qui défilent),
// le programme quand il existe, « Jouez et gagnez », les services de l'API-ZF et les démarches en ligne.
// Chaque section apparaît en douceur au défilement.
export default function HomePage() {
  const { t, i18n } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const now = useNow();
  const formats = useHubFormats(i18n.resolvedLanguage);

  // Le programme se recharge seul toutes les 30 secondes et au retour sur la page : un ajout fait dans
  // l'administration apparaît sans que le visiteur recharge. Ces mises à jour silencieuses gardent l'affichage en cas d'échec.
  useEffect(() => {
    let active = true;
    const load = (silent) => {
      if (!silent) {
        setLoading(true);
        setError('');
      }
      api.publicToday()
        .then((result) => { if (active) { setData(result); setError(''); } })
        .catch((requestError) => { if (active && !silent) setError(publicErrorMessage(t, requestError)); })
        .finally(() => { if (active && !silent) setLoading(false); });
    };
    const refresh = () => { if (!document.hidden) load(true); };

    load(false);
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [t]);

  const isEmpty = data && !data.spotlight && data.today.length === 0 && data.upcoming.length === 0;

  return (
    <>
      <HomeHero data={data} formats={formats} now={now} />
      <main className="public-container home-main">
        {loading && <p className="public-message">{t('home.loading')}</p>}
        {error && <div className="public-message is-error"><p>{error}</p></div>}
        {/* Programme encore vide : rien à la place (les stands défilent déjà dans le bandeau). */}
        {!loading && !error && data && !isEmpty && (
          <Reveal className="home-program">
            {data.spotlight && <SpotlightCard spotlight={data.spotlight} />}
            <div className="home-columns">
              <TodaySchedule events={data.today} formats={formats} now={now} />
              {data.upcoming.length > 0 && <UpcomingSchedule events={data.upcoming} formats={formats} />}
            </div>
          </Reveal>
        )}
        <Reveal><HomePlay /></Reveal>
        <HomeServices />
      </main>
    </>
  );
}
