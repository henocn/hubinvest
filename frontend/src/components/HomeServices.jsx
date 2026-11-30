import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from './Reveal';
import { ProcedureArt, ServiceArt } from './ServiceArt';
import { PROCEDURES_URL, procedures as allProcedures, services as allServices } from '../content/services';

const DOMAINS = ['free_zone', 'investment_code', 'blue_book'];
// Les tuiles alternent trois fonds pâles de la charte : vert, jaune, rouge.
const TONES = ['green', 'yellow', 'red'];

// Chiffre qui compte de 0 à sa valeur quand il arrive à l'écran (directement la valeur si l'appareil limite les animations).
function CountUp({ value }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setShown(value);
      return undefined;
    }
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / 900);
        setShown(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = window.requestAnimationFrame(step);
      };
      frame = window.requestAnimationFrame(step);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => { observer.disconnect(); window.cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref} className="procedure-tile-count" aria-label={String(value)}>{shown}</span>;
}

// « Les services de l'API-ZF » (document v4, M1) : six tuiles illustrées à toucher (le dessin bouge, la tuile déplie la
// promesse et le guichet), puis les démarches déjà en ligne en trois tuiles de couleur (domaine et nombre qui compte).
// Contenu statique : content/services.js.
export default function HomeServices() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(null);
  const language = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'fr';
  const services = allServices.map((item) => ({ id: item.key, stage: item.stage, limited: Boolean(item.limited), ...item[language] }));
  const procedures = allProcedures.map((item) => ({ id: item.id, domain: item.domain, url: item.url, title: item[language] }));
  const byDomain = DOMAINS.map((domain) => ({ domain, count: procedures.filter((item) => item.domain === domain).length })).filter((group) => group.count);

  return (
    <>
      {services.length > 0 && (
        <Reveal as="section" className="home-services" aria-labelledby="home-services-title">
          <h2 id="home-services-title">{t('services.title')}</h2>
          <ul className="service-cards">
            {services.map((item, index) => {
              const isOpen = open === item.id;
              return (
                <li key={item.id} className={`service-card tone-${TONES[index % TONES.length]}${isOpen ? ' is-open' : ''}`} style={{ '--i': index }}>
                  <button
                    className="service-card-toggle"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`service-${item.id}`}
                    onClick={() => setOpen(isOpen ? null : item.id)}
                  >
                    <ServiceArt id={item.id} />
                    <h3>{item.title}</h3>
                    <ChevronDown className="service-card-chevron" size={18} aria-hidden="true" />
                  </button>
                  <div className="service-card-more" id={`service-${item.id}`}>
                    <div>
                      <p className="service-card-promise">{item.promise}</p>
                      {(item.place || item.limited) && (
                        <p className="service-card-place">
                          {item.place && <><MapPin size={15} aria-hidden="true" /><span>{item.place}</span></>}
                          {item.limited && <em>{t('services.limited')}</em>}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      )}

      {procedures.length > 0 && (
        <Reveal as="section" className="home-procedures" aria-labelledby="home-procedures-title">
          <h2 id="home-procedures-title">{t('services.procedures', { count: procedures.length })}</h2>
          <ul className="procedure-tiles">
            {/* Toute la tuile mène à la plateforme officielle des démarches, dans un nouvel onglet. */}
            {byDomain.map(({ domain, count }, index) => (
              <li key={domain}>
                <a className={`procedure-tile is-${domain}`} style={{ '--i': index }} href={PROCEDURES_URL} target="_blank" rel="noreferrer" title={t('services.external')}>
                  <ProcedureArt domain={domain} />
                  <span className="procedure-tile-name">{t(`services.domains.${domain}`)}</span>
                  <CountUp value={count} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </>
  );
}
