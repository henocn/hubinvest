import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import PhoneField from './PhoneField';
import PublicDialog from './PublicDialog';
import { api } from '../lib/api';
import { isValidPhone } from '../lib/phone';
import { publicErrorMessage } from '../lib/public-error';

// Identifie le joueur une seule fois pour les deux jeux des Défis, avec deux champs seulement : le nom, puis le contact,
// un téléphone avec le Togo (+228) par défaut, comme les autres formulaires du site.
export default function PlayerIdentifyDialog({ onClose, onIdentified }) {
  const { t } = useTranslation();
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (!isValidPhone(contact)) return;
    setLoading(true);
    setError('');
    try {
      onIdentified(await api.createChallengePassport({ fullName: fullName.trim(), contact }));
    } catch (requestError) {
      setError(publicErrorMessage(t, requestError));
      setLoading(false);
    }
  };

  return (
    <PublicDialog title={t('play.identifyTitle')} intro={t('play.identifyIntro')} onClose={onClose} locked={loading}>
      <form className="player-form" onSubmit={submit} noValidate>
        <label>{t('play.fullName')}<input value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} maxLength={120} autoComplete="name" autoFocus required /></label>
        <PhoneField label={t('play.contact')} value={contact} onChange={setContact} showError={submitted} />
        {error && <p className="request-error" role="alert">{error}</p>}
        <button className="button button-primary button-large" type="submit" disabled={loading || fullName.trim().length < 2 || !contact}>{loading ? t('play.identifying') : t('play.identifySubmit')}<ArrowRight size={18} /></button>
      </form>
    </PublicDialog>
  );
}
