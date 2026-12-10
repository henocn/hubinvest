import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, CircleAlert, Disc3, TimerOff } from 'lucide-react';
import Confetti, { ConfettiRain } from '../components/Confetti';
import { GiftArt, GuichetArt, TrophyArt } from '../components/ServiceArt';
import { api } from '../lib/api';
import { readChallengePassportToken } from '../lib/challenge-passport-store';
import { publicErrorMessage } from '../lib/public-error';

// « ?pour=defi » ou « ?pour=roue » : le jeu dont le joueur vient récupérer le cadeau ; sans paramètre (QR scanné avec
// l'appareil photo du téléphone), tout ce qui lui revient.
const KINDS = { defi: 'reward', roue: 'prize' };
const storageKey = (sig, kind) => `hub-claim:${sig}:${kind}`;

const readStored = (key, player) => {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(key) || 'null');
    return value && value.player === player && new Date(value.expiresAt).getTime() > Date.now() ? value : null;
  } catch {
    return null;
  }
};
const store = (key, value) => { try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ } };
const forget = (key) => { try { window.sessionStorage.removeItem(key); } catch { /* stockage indisponible */ } };

// Heure qui défile à la seconde : l'équipe voit que l'écran est vivant, pas une capture.
function LiveClock({ since }) {
  const { i18n } = useTranslation();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const locale = i18n.resolvedLanguage?.startsWith('en') ? 'en-GB' : 'fr-FR';
  const time = new Intl.DateTimeFormat(locale, { timeZone: 'Africa/Lome', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
  const seconds = Math.max(0, Math.round((now - since) / 1000));
  return <p className="reward-clock"><span>{time}</span><small>{seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min`}</small></p>;
}

// Compte à rebours de dix minutes, en anneau : jaune, puis rouge pendant la dernière minute.
function Countdown({ expiresAt, total, onEnd }) {
  const { t } = useTranslation();
  const end = new Date(expiresAt).getTime();
  const [left, setLeft] = useState(() => Math.max(0, end - Date.now()));
  useEffect(() => {
    const tick = () => {
      const value = Math.max(0, end - Date.now());
      setLeft(value);
      if (!value) onEnd();
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [end, onEnd]);
  const seconds = Math.ceil(left / 1000);
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const ratio = Math.max(0, Math.min(1, left / total));
  const circumference = 2 * Math.PI * 52;
  return (
    <div className={`reward-countdown${seconds <= 60 ? ' is-last' : ''}`} role="timer" aria-label={t('reward.timeLeft', { time: label })}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" className="reward-countdown-track" />
        <circle cx="60" cy="60" r="52" className="reward-countdown-bar" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - ratio)} />
      </svg>
      <span className="reward-countdown-time" aria-hidden="true">{label}</span>
      <small aria-hidden="true">{t('reward.toCollect')}</small>
    </div>
  );
}

// Page ouverte par le QR du comptoir (Stand API-ZF). Le scan ne marque rien : l'écran, en fête (confettis, cadeau qui
// saute), montre le nom du joueur, son cadeau (lot de la roue ; la récompense du Défi n'est pas précisée) et dix minutes
// de compte à rebours, puis « Récupéré ? » et un bouton « Oui » touché devant l'équipe. Sur la même page, le cadeau est
// alors marqué récupéré (heure qui défile) et c'est fini. Un second passage affiche en rouge l'heure de la dernière récupération.
export default function RewardPage({ sig }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const kind = KINDS[new URLSearchParams(location.search).get('pour')] || 'all';
  const key = storageKey(sig, kind);
  const [player] = useState(() => readChallengePassportToken());
  const [state, setState] = useState(player ? { status: 'loading' } : { status: 'identify' });

  const fail = useCallback((error) => {
    const at = error.details?.redeemedAt ? new Date(error.details.redeemedAt) : null;
    // Récupéré il y a quelques secondes (double toucher, page rechargée) : c'est la même remise, l'écran reste vert.
    if (error.code === 'REWARD_ALREADY_REDEEMED' && at && Date.now() - at.getTime() < 15_000) {
      setState({ status: 'claimed', result: { displayName: error.details?.displayName || '', items: [] }, at });
    } else if (error.code === 'REWARD_ALREADY_REDEEMED') setState({ status: 'already', at });
    else if (error.code === 'REWARD_CLAIM_EXPIRED') setState({ status: 'expired' });
    else if (error.code === 'CHALLENGE_NOT_COMPLETED') setState({ status: 'incomplete' });
    else if (error.code === 'CHALLENGE_PLAYER_REQUIRED') setState({ status: 'identify' });
    else setState({ status: 'error', message: publicErrorMessage(t, error) });
  }, [t]);

  // Le scan : nom, cadeau et ticket de dix minutes (repris tel quel si la page est rechargée pendant le compte à rebours).
  useEffect(() => {
    if (!player) return undefined;
    const saved = readStored(key, player);
    if (saved) {
      setState({ status: 'ready', preview: saved });
      return undefined;
    }
    let active = true;
    api.claimPreview({ player, sig, kind })
      .then((preview) => {
        if (!active) return;
        const value = { ...preview, player, startedAt: Date.now() };
        store(key, value);
        navigator.vibrate?.([60, 40, 60]);
        setState({ status: 'ready', preview: value });
      })
      .catch((error) => { if (active) fail(error); });
    return () => { active = false; };
  }, [fail, key, kind, player, sig]);

  const expire = useCallback(() => {
    forget(key);
    setState((current) => (current.status === 'ready' ? { status: 'expired' } : current));
  }, [key]);

  const collect = async () => {
    const { preview } = state;
    setState({ status: 'collecting', preview });
    try {
      const result = await api.claimReward({ player, sig, ticket: preview.ticket });
      forget(key);
      navigator.vibrate?.([80, 50, 80, 50, 160]);
      setState({ status: 'claimed', result, at: new Date() });
    } catch (error) {
      forget(key);
      fail(error);
    }
  };

  const locale = i18n.resolvedLanguage?.startsWith('en') ? 'en-GB' : 'fr-FR';
  const when = (date) => new Intl.DateTimeFormat(locale, { timeZone: 'Africa/Lome', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(date);

  // Une seule page : après « Oui », la même page reste (nom, cadeau, confettis) et dit « Récupéré » avec l'heure qui défile.
  if (['ready', 'collecting', 'claimed'].includes(state.status)) {
    const done = state.status === 'claimed';
    const view = done ? state.result : state.preview;
    const prizes = view.items.filter((item) => item.kind === 'prize');
    const hasReward = view.items.some((item) => item.kind === 'reward');
    return (
      <main className={`reward-page is-ready${done ? ' is-done' : ''}`}>
        <span className="reward-rays" aria-hidden="true" />
        <ConfettiRain />
        <Confetti key={done ? 'done' : 'ready'} />
        <div className="reward-stage">
          {prizes.length ? <GiftArt /> : <TrophyArt />}
          <p className="reward-kicker">{t('reward.congrats')}</p>
          <h1 className="reward-person">{view.displayName}</h1>
          {prizes.length > 0 && (
            <div className="reward-gift">
              <small>{t(prizes.length > 1 ? 'reward.yourGifts' : 'reward.yourGift')}</small>
              {prizes.map((item, index) => <strong key={index}>{item.label}</strong>)}
              {hasReward && <span>+ {t('reward.challengeReward')}</span>}
            </div>
          )}
          {done ? (
            <div className="reward-done" role="status">
              <span className="reward-done-check" aria-hidden="true"><Check size={34} strokeWidth={3.2} /></span>
              <strong>{t('reward.claimed')}</strong>
              <LiveClock since={state.at} />
            </div>
          ) : (
            <>
              <Countdown expiresAt={state.preview.expiresAt} total={600_000} onEnd={expire} />
              <p className="reward-question">{t('reward.question')}</p>
              <button className="button reward-collect" type="button" onClick={collect} disabled={state.status === 'collecting'}>
                {state.status === 'collecting' ? t('reward.collecting') : t('reward.yes')}
              </button>
              <p className="reward-hint">{t('reward.collectHint')}</p>
            </>
          )}
          {done && (
            // Après la remise, le visiteur est devant l'équipe : on l'envoie au guichet (bouton principal), puis à
            // son tour de roue offert (un par lot récupéré).
            <div className="reward-next">
              <div className="reward-guichet">
                <GuichetArt id="project" />
                <strong>{t('reward.guichetTitle')}</strong>
                <p>{t('reward.guichetText')}</p>
                <Link className="button button-primary neon-button reward-guichet-go" to="/guichets">{t('reward.guichetAction')}<ArrowRight size={18} aria-hidden="true" /></Link>
              </div>
              {view.items.length > 0 && (
                <Link className="reward-bonus" to="/roue"><Disc3 size={20} aria-hidden="true" /><span>{t('reward.bonus', { count: view.items.length })}</span><strong>{t('reward.bonusAction')}</strong></Link>
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  if (state.status === 'expired') {
    return (
      <main className="reward-page is-expired" role="status">
        <span className="reward-box" aria-hidden="true"><TimerOff size={72} strokeWidth={1.8} /></span>
        <h1>{t('reward.expired')}</h1>
        <p>{t('reward.expiredText')}</p>
        <Link className="button button-secondary" to="/defis">{t('reward.back')}</Link>
      </main>
    );
  }

  if (state.status === 'already') {
    return (
      <main className="reward-page is-already" role="status">
        <span className="reward-box" aria-hidden="true"><CircleAlert size={72} strokeWidth={1.8} /></span>
        <h1>{t('reward.already')}</h1>
        {state.at && <p>{t('reward.alreadyAt', { when: when(state.at) })}</p>}
      </main>
    );
  }

  return (
    <main className="public-container reward-page-plain">
      {state.status === 'loading' && <p className="public-message">{t('reward.loading')}</p>}
      {state.status === 'identify' && <p className="public-message">{t('reward.identify')} <Link to="/defis">{t('passage.seeRoute')}</Link></p>}
      {state.status === 'incomplete' && <p className="public-message">{t('reward.incomplete')} <Link to="/defis">{t('passage.seeRoute')}</Link></p>}
      {state.status === 'error' && <p className="public-message is-error">{state.message}</p>}
    </main>
  );
}
