export default function PokeballDecor() {
  return (
    <div className="pokeball-decor" aria-hidden>
      <svg viewBox="0 0 100 100" width="100%" height="100%" role="presentation">
        <defs>
          <clipPath id="clipCircle">
            <circle cx="50" cy="50" r="48" />
          </clipPath>
        </defs>
        <g clipPath="url(#clipCircle)">
          <rect x="0" y="0" width="100" height="100" fill="#ffffff" />
          <rect x="0" y="0" width="100" height="50" fill="#e74b4b" />
          <rect x="-5" y="46" width="110" height="8" fill="#0e0e0e" />
        </g>
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="#0e0e0e"
          strokeWidth="4"
        />
        <circle
          cx="50"
          cy="50"
          r="12"
          fill="#ffffff"
          stroke="#0e0e0e"
          strokeWidth="4"
        />
      </svg>
    </div>
  );
}
