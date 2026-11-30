import { DecoWheel } from './PlayCard';
import { RouteArt, WheelArt } from './ServiceArt';
import { useTranslation } from 'react-i18next';
import PublicDialog from './PublicDialog';
import { useSiteSettings } from '../lib/settings';

// Règles des deux jeux, ouvertes depuis « Règles du jeu » : les pastilles de la page restent visuelles.
export default function GameRulesDialog({ onClose }) {
  const { t } = useTranslation();
  // Tours de roue de chaque joueur, réglés dans le back office.
  const spins = Math.max(1, Number(useSiteSettings().wheelSpinsPerCode) || 1);
  const games = [
    { key: 'route', Art: () => <RouteArt />, title: t('play.routeTitle'), steps: [t('rules.route1'), t('rules.route2'), t('rules.route3')] },
    { key: 'wheel', Art: () => <WheelArt><DecoWheel /></WheelArt>, title: t('wheel.title'), steps: [t('rules.wheel1', { count: spins }), t('rules.wheel2')] },
  ];
  return (
    <PublicDialog title={t('rules.title')} onClose={onClose} className="rules-dialog">
      {games.map(({ key, Art, title, steps }) => (
        <section key={key} className={`rules-game is-${key}`}>
          <h3><Art />{title}</h3>
          <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </section>
      ))}
      <p className="rules-note">{t('rules.note')}</p>
    </PublicDialog>
  );
}
