// Illustrations en couleurs de l'accueil (charte : vert, vert foncé, jaune, rouge, encre), dessinées à la main en SVG.
// Chaque dessin a une partie qui bouge au survol ou quand la tuile s'ouvre (classes art-*, animées dans public.css).
const G = '#156c53';
const GD = '#005b3f';
const Y = '#ffcf15';
const R = '#d31b34';
const INK = '#0f1822';
const BLUE = '#2f6fd6';

const Ground = () => <ellipse cx="32" cy="58" rx="20" ry="3.5" fill={GD} opacity="0.16" />;

const SERVICE_ART = {
  // Accueil et orientation : un panneau indicateur, flèches verte et jaune.
  orientation: (
    <>
      <Ground />
      <rect x="29.5" y="10" width="5" height="48" rx="2" fill={INK} />
      <g className="art-sign-a">
        <path d="M9 14h33l7 7-7 7H9z" fill={G} />
        <path d="M15 21h21" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
      </g>
      <g className="art-sign-b">
        <path d="M55 33H22l-7 7 7 7h33z" fill={Y} />
        <path d="M28 40h21" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.45" />
      </g>
      <circle cx="32" cy="9" r="4.5" fill={R} />
    </>
  ),
  // Régimes d'investissement : une balance, des pièces d'un côté.
  regimes: (
    <>
      <Ground />
      <path d="M21 58h22l-4-7H25z" fill={GD} />
      <rect x="30.5" y="14" width="3" height="38" rx="1.5" fill={GD} />
      <g className="art-beam">
        <rect x="8" y="14.5" width="48" height="3.2" rx="1.6" fill={INK} />
        <path d="M13 17l-6 14M13 17l6 14M51 17l-6 14M51 17l6 14" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M5 31h16a8 6.5 0 0 1-16 0z" fill={G} />
        <path d="M43 31h16a8 6.5 0 0 1-16 0z" fill={G} />
        <ellipse cx="13" cy="29.4" rx="5" ry="1.9" fill={Y} stroke={GD} strokeWidth="1" />
        <ellipse cx="13" cy="26.8" rx="5" ry="1.9" fill={Y} stroke={GD} strokeWidth="1" />
        <ellipse cx="13" cy="24.2" rx="5" ry="1.9" fill={Y} stroke={GD} strokeWidth="1" />
        <rect x="47" y="24.5" width="8" height="6.5" rx="1.2" fill={R} />
      </g>
      <circle cx="32" cy="12" r="4" fill={R} />
    </>
  ),
  // Facilitation administrative : un dossier et son tampon « validé ».
  facilitation: (
    <>
      <Ground />
      <path d="M14 7h25l11 11v37a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill="#fff" stroke={GD} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M39 7v11h11" fill="#d8ebe2" stroke={GD} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 24h20M18 31h25M18 38h14" stroke="#9cc5b4" strokeWidth="3" strokeLinecap="round" />
      <g className="art-stamp">
        <circle cx="45" cy="47" r="11.5" fill={R} />
        <circle cx="45" cy="47" r="8.3" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.7" />
        <path d="M40.2 47.2l3.2 3.2 6.4-6.8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  ),
  // Implantation industrielle : une usine, sa cheminée qui fume.
  industrial_site: (
    <>
      <Ground />
      <g className="art-smoke">
        <circle cx="48" cy="11" r="4" fill="#c9d6d0" />
        <circle cx="53" cy="5" r="3" fill="#c9d6d0" />
      </g>
      <rect x="44" y="15" width="8" height="42" fill={R} />
      <rect x="44" y="20" width="8" height="3" fill="#fff" opacity="0.85" />
      <path d="M8 57V31l12-8v8l12-8v8l12-8v34z" fill={G} />
      <g className="art-windows">
        <rect x="12" y="36" width="6" height="6" fill={Y} />
        <rect x="23" y="36" width="6" height="6" fill={Y} />
        <rect x="34" y="36" width="6" height="6" fill={Y} />
        <rect x="12" y="46" width="6" height="6" fill={Y} />
        <rect x="34" y="46" width="6" height="6" fill={Y} />
      </g>
      <rect x="22" y="46" width="8" height="11" fill={GD} />
    </>
  ),
  // Accompagnement après implantation : une fusée qui décolle.
  aftercare: (
    <>
      <path d="M10 8l1.4 3.6L15 13l-3.6 1.4L10 18l-1.4-3.6L5 13l3.6-1.4z" fill={Y} />
      <path d="M55 46l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill={Y} />
      <g transform="translate(32 33) rotate(38) scale(0.8) translate(-32 -33)">
        <g className="art-rocket">
          <g className="art-flame">
            <path d="M25 44h14c0 7-3 11-7 15-4-4-7-8-7-15z" fill={Y} />
            <path d="M28.5 44h7c0 4-1.5 6.5-3.5 9-2-2.5-3.5-5-3.5-9z" fill={R} />
          </g>
          <path d="M22 36l-7 8v6l7-4zM42 36l7 8v6l-7-4z" fill={R} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 5c7 6 10 15 10 27v12H22V32c0-12 3-21 10-27z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 5c3.4 2.9 5.8 6.3 7.4 10.5H24.6C26.2 11.3 28.6 7.9 32 5z" fill={R} />
          <circle cx="32" cy="27" r="5" fill={G} stroke={INK} strokeWidth="2.5" />
          <circle cx="30.4" cy="25.4" r="1.4" fill="#fff" />
        </g>
      </g>
    </>
  ),
  // Opportunités et partenariats : deux pièces de puzzle qui s'emboîtent, une étincelle quand elles se rejoignent.
  partnerships: (
    <>
      <Ground />
      <path className="art-spark" d="M32 3l1.8 4.6L38.5 9.5l-4.7 1.8L32 16l-1.8-4.7-4.7-1.8 4.7-1.9z" fill={R} />
      <path className="art-piece-a" d="M7 20h23v11a5.2 5.2 0 1 1 0 10.4V52H7z" fill={G} />
      <path className="art-piece-b" d="M34 20h23v32H34V41.4a5.2 5.2 0 1 0 0-10.4z" fill={Y} />
      <circle className="art-piece-a" cx="15" cy="28" r="2" fill="#fff" opacity="0.5" />
    </>
  ),
};

export function ServiceArt({ id }) {
  return (
    <svg className={`service-art is-${id}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {SERVICE_ART[id] || SERVICE_ART.orientation}
    </svg>
  );
}

const PROCEDURE_ART = {
  // Zone franche : des conteneurs empilés.
  free_zone: (
    <>
      <rect x="10" y="9" width="28" height="15" rx="1.5" fill="#fff" />
      <path d="M16 12v9M22 12v9M28 12v9M34 12v9" stroke={G} strokeWidth="2" strokeLinecap="round" />
      <rect x="3" y="26" width="42" height="17" rx="1.5" fill={Y} />
      <path d="M9 29v11M15 29v11M21 29v11M27 29v11M33 29v11M39 29v11" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.35" />
    </>
  ),
  // Code des investissements : un livre de loi.
  investment_code: (
    <>
      <rect x="9" y="5" width="30" height="36" rx="2" fill={G} />
      <rect x="9" y="5" width="6" height="36" rx="2" fill={GD} />
      <path d="M15 41h24v3H17a2 2 0 0 1-2-2z" fill="#fff" stroke={GD} strokeWidth="1.5" />
      <rect x="19" y="11" width="15" height="7" rx="1" fill={Y} />
      <text x="26.5" y="35" textAnchor="middle" fontFamily="Georgia, serif" fontSize="15" fontWeight="700" fill="#fff">§</text>
    </>
  ),
  // Carnet bleu : un carnet bleu, son élastique et son marque-page.
  blue_book: (
    <>
      <path d="M19 41v6l3-2 3 2v-6" fill={R} />
      <rect x="10" y="4" width="28" height="38" rx="2.5" fill={BLUE} stroke="#fff" strokeWidth="1.5" />
      <rect x="32" y="4" width="3" height="38" fill={INK} opacity="0.45" />
      <rect x="15" y="11" width="13" height="9" rx="1" fill="#fff" />
      <path d="M17.5 14.5h8M17.5 17.5h5" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
};

export function ProcedureArt({ domain }) {
  return (
    <svg className="procedure-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {PROCEDURE_ART[domain] || PROCEDURE_ART.free_zone}
    </svg>
  );
}

// Roue dentée pour le dessin « Mon entreprise » : dents alternées entre deux rayons.
const gearPath = (cx, cy, outer, inner, teeth) => {
  const step = Math.PI / teeth;
  const points = [];
  for (let index = 0; index < teeth * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const a0 = index * step - step * 0.42;
    const a1 = index * step + step * 0.42;
    points.push(`${(cx + radius * Math.cos(a0)).toFixed(2)},${(cy + radius * Math.sin(a0)).toFixed(2)}`, `${(cx + radius * Math.cos(a1)).toFixed(2)},${(cy + radius * Math.sin(a1)).toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
};

const GUICHET_ART = {
  // Mon projet d'investissement : une ampoule qui s'allume.
  project: (
    <>
      <path className="art-rays" d="M32 2v5M13 9l3.5 3.5M51 9l-3.5 3.5M5 26h5M54 26h5" stroke={Y} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 11a15.5 15.5 0 0 0-8.8 28.3V44h17.6v-4.7A15.5 15.5 0 0 0 32 11z" fill={Y} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26.5 31l2.75 4 2.75-4 2.75 4 2.75-4" fill="none" stroke={R} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="23" y="44" width="18" height="5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <rect x="25" y="49" width="14" height="5" rx="2" fill="#c9d6d0" stroke={INK} strokeWidth="2.5" />
      <rect x="29" y="54" width="6" height="3.5" rx="1.75" fill={INK} />
    </>
  ),
  // Quel régime : un agrément avec sa médaille.
  regime: (
    <>
      <rect x="8" y="7" width="36" height="46" rx="2.5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M15 17h22M15 24h22M15 31h14" stroke="#9cc5b4" strokeWidth="3" strokeLinecap="round" />
      <g className="art-medal">
        <path d="M38 47l-4 12 5-2 3 4 3-11zM50 47l4 12-5-2-3 4-3-11z" fill={R} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="44" cy="42" r="10" fill={Y} stroke={INK} strokeWidth="2.5" />
        <path d="M39.5 42l3 3 5.5-5.5" fill="none" stroke={G} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  ),
  // Mon entreprise, mes difficultés : un engrenage et un marteau, on répare.
  company: (
    <>
      <g className="art-gear">
        <path d={gearPath(26, 36, 18, 13.5, 9)} fill={Y} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="26" cy="36" r="5.5" fill={GD} stroke={INK} strokeWidth="2.5" />
      </g>
      <g transform="rotate(-35 44 28)">
        <g className="art-hammer">
          <rect x="41" y="16" width="6" height="34" rx="3" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <rect x="33" y="7" width="22" height="11" rx="2" fill={R} stroke={INK} strokeWidth="2.5" />
        </g>
      </g>
    </>
  ),
};

export function GuichetArt({ id }) {
  return (
    <svg className={`guichet-art is-${id}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {GUICHET_ART[id] || GUICHET_ART.project}
    </svg>
  );
}

// Petites icônes en couleur des deux façons de joindre un guichet : rendez-vous (calendrier), rappel (téléphone).
export function ModeArt({ mode }) {
  return (
    <svg className="mode-art" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {mode === 'callback' ? (
        <>
          <path d="M14.5 2.5a7 7 0 0 1 7 7M14.5 6.2a3.3 3.3 0 0 1 3.3 3.3" fill="none" stroke={Y} strokeWidth="2" strokeLinecap="round" />
          <path d="M21 16.4v2.8a1.9 1.9 0 0 1-2.1 1.9 18.8 18.8 0 0 1-8.2-2.9 18.5 18.5 0 0 1-5.7-5.7A18.8 18.8 0 0 1 2.1 4.2 1.9 1.9 0 0 1 4 2.1h2.8a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L7.8 9.6a15.2 15.2 0 0 0 5.7 5.7l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.3 1.8.6 2.7.7a1.9 1.9 0 0 1 1.6 2z" fill={G} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3z" fill={R} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M8 3v4M16 3v4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M8.5 15l2.4 2.4 4.6-4.6" fill="none" stroke={G} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

// Écrans de réussite : le rendez-vous réservé (calendrier coché), la demande de rappel envoyée (avion en papier).
export function SuccessArt({ kind }) {
  return (
    <svg className={`success-art is-${kind}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {kind === 'request' ? (
        <>
          <path className="art-trail" d="M4 56c7-1 13-5 17-11" fill="none" stroke={G} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="3 5" />
          <g className="art-plane">
            <path d="M5 30L59 7 45 55 31 39z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M59 7L31 39l-3 14 9-10" fill="#d8ebe2" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
          <circle cx="52" cy="50" r="2.2" fill={Y} />
          <circle cx="12" cy="14" r="2.6" fill={R} />
        </>
      ) : (
        <>
          <rect x="7" y="13" width="44" height="41" rx="3" fill="#fff" stroke={GD} strokeWidth="2.5" />
          <path d="M7 16a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v8H7z" fill={G} stroke={GD} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="16" y="7" width="4.5" height="11" rx="2.25" fill={INK} />
          <rect x="37.5" y="7" width="4.5" height="11" rx="2.25" fill={INK} />
          <path d="M14 32h6M25 32h6M36 32h6M14 41h6M25 41h6" stroke="#9cc5b4" strokeWidth="3" strokeLinecap="round" />
          <g className="art-check">
            <circle cx="45" cy="47" r="12" fill={Y} stroke={INK} strokeWidth="2.5" />
            <path d="M39.5 47l3.8 3.8 6.8-7" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="55" y="9" width="4" height="4" fill={R} transform="rotate(20 57 11)" />
          <rect x="3" y="57" width="4" height="4" fill={Y} transform="rotate(-15 5 59)" />
        </>
      )}
    </svg>
  );
}

// Défi des stands : une carte au trésor, son chemin en pointillés qui avance et la croix rouge.
export function RouteArt() {
  return (
    <svg className="route-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M5 14l17-6 20 6 17-6v42l-17 6-20-6-17 6z" fill="#fff4c7" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 8v42M42 14v42" stroke={INK} strokeWidth="2" opacity="0.18" />
      <path className="art-path" d="M12 47c6-2 5-12 13-12s9 8 16 4 6-13 7-17" fill="none" stroke={G} strokeWidth="2.8" strokeLinecap="round" strokeDasharray="3.5 4" />
      <circle cx="12" cy="47" r="3.2" fill={G} />
      <g className="art-x">
        <path d="M44 15l8 8M52 15l-8 8" stroke={R} strokeWidth="3.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// Comptoir des récompenses : un grand cadeau dont le couvercle saute (lot de la roue)…
export function GiftArt() {
  return (
    <svg className="reward-art is-gift" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="112" rx="34" ry="5" fill={INK} opacity="0.25" />
      <path className="art-twinkle" d="M18 30l2.6 6.4L27 39l-6.4 2.6L18 48l-2.6-6.4L9 39l6.4-2.6z" fill={Y} />
      <path className="art-twinkle" d="M101 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" />
      <rect x="22" y="56" width="76" height="52" rx="4" fill={R} stroke={INK} strokeWidth="4" />
      <rect x="52" y="56" width="16" height="52" fill={Y} stroke={INK} strokeWidth="4" />
      <g className="art-lid">
        <path d="M60 38c-6-14-26-14-22-3 2 6 14 6 22 3zM60 38c6-14 26-14 22-3-2 6-14 6-22 3z" fill={Y} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x="16" y="38" width="88" height="20" rx="4" fill={R} stroke={INK} strokeWidth="4" />
        <rect x="52" y="38" width="16" height="20" fill={Y} stroke={INK} strokeWidth="4" />
      </g>
    </svg>
  );
}

// … ou une coupe (récompense du Défi, qui n'est pas précisée).
export function TrophyArt() {
  return (
    <svg className="reward-art is-trophy" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="113" rx="32" ry="5" fill={INK} opacity="0.25" />
      <path className="art-twinkle" d="M16 28l2.6 6.4L25 37l-6.4 2.6L16 46l-2.6-6.4L7 37l6.4-2.6z" fill="#fff" />
      <path className="art-twinkle" d="M103 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={Y} />
      <path d="M34 24H18c0 18 8 28 22 30M86 24h16c0 18-8 28-22 30" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M32 14h56v22c0 18-12 32-28 32S32 54 32 36z" fill={Y} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M44 22v14c0 8 4 14 10 18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <rect x="53" y="68" width="14" height="16" fill={Y} stroke={INK} strokeWidth="4" />
      <rect x="38" y="84" width="44" height="20" rx="3" fill={GD} stroke={INK} strokeWidth="4" />
      <rect x="47" y="90" width="26" height="7" rx="1.5" fill={Y} />
      <path d="M60 26l3.2 6.6 7.2 1-5.2 5 1.3 7.2L60 42.4l-6.5 3.4 1.3-7.2-5.2-5 7.2-1z" fill={R} />
    </svg>
  );
}

// Roue des opportunités : la petite roue (passée en enfant) qui tourne, son aiguille et un cadeau qui sautille.
export function WheelArt({ children }) {
  return (
    <span className="wheel-art" aria-hidden="true">
      {children}
      <span className="wheel-art-pointer" />
      <svg className="wheel-art-gift" viewBox="0 0 32 32" focusable="false">
        <path d="M10 8c-3-4 3-7 6 0 3-7 9-4 6 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <rect x="4" y="9" width="24" height="7" rx="1.5" fill={R} stroke={INK} strokeWidth="2" />
        <rect x="6" y="16" width="20" height="13" rx="1.5" fill={R} stroke={INK} strokeWidth="2" />
        <path d="M16 9v20" stroke={Y} strokeWidth="4" />
      </svg>
    </span>
  );
}
