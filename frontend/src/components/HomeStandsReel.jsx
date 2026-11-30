import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, resolveAssetUrl } from '../lib/api';

// Défilé des stands en bas du bandeau d'accueil : les vraies photos des stands passent en continu (pause au survol ou
// au toucher), chacune mène à sa fiche. La liste est doublée pour boucler sans saut ; la copie est cachée aux lecteurs
// d'écran et au clavier. Si l'appareil demande moins d'animations, la bande se fait défiler à la main.
export default function HomeStandsReel() {
  const [stands, setStands] = useState([]);
  const [held, setHeld] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.publicOccupants()
      .then((data) => { if (active) setStands((data || []).filter((stand) => stand.coverImageUrl)); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (stands.length < 3) return null;

  const item = (stand, copy) => (
    <li key={`${copy ? 'b' : 'a'}-${stand.id}`} aria-hidden={copy || undefined}>
      <a
        href={`/stands/${stand.slug}`}
        tabIndex={copy ? -1 : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
          event.preventDefault();
          navigate(`/stands/${stand.slug}`);
        }}
      >
        <span className="home-reel-photo"><img src={resolveAssetUrl(stand.coverImageUrl)} alt="" loading="lazy" /></span>
        <span className="home-reel-name">{stand.name}</span>
      </a>
    </li>
  );

  return (
    <div className="home-reel">
      <div
        className={`home-reel-viewport${held ? ' is-held' : ''}`}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => window.setTimeout(() => setHeld(false), 600)}
        onPointerCancel={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <ul className="home-reel-track" style={{ '--reel-duration': `${stands.length * 4.5}s` }}>
          {stands.map((stand) => item(stand, false))}
          {stands.map((stand) => item(stand, true))}
        </ul>
      </div>
    </div>
  );
}
