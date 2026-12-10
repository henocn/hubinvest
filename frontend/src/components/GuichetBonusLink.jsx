import { Link } from 'react-router-dom';
import { Disc3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

// Après une demande au guichet : le tour de roue offert, qui mène à la roue.
export default function GuichetBonusLink() {
  const { t } = useTranslation();
  return (
    <Link className="reward-bonus guichet-bonus-link" to="/roue">
      <Disc3 size={20} aria-hidden="true" />
      <span>{t('reward.bonus', { count: 1 })}</span>
      <strong>{t('reward.bonusAction')}</strong>
    </Link>
  );
}
