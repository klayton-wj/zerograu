/** Símbolo da Zero Grau: tampinha de garrafa com um floco de gelo e o sinal de grau. */
const CAP = "32.0,1.0 36.2,4.3 41.1,2.4 44.1,6.8 49.5,6.4 51.0,11.5 56.2,12.7 56.2,18.0 60.9,20.7 59.3,25.8 62.9,29.7 59.9,34.1 62.2,38.9 58.1,42.2 58.8,47.5 53.9,49.5 53.1,54.7 47.8,55.1 45.5,59.9 40.3,58.8 36.6,62.7 32.0,60.0 27.4,62.7 23.7,58.8 18.5,59.9 16.2,55.1 10.9,54.7 10.1,49.5 5.2,47.5 5.9,42.2 1.8,38.9 4.1,34.1 1.1,29.7 4.7,25.8 3.1,20.7 7.8,18.0 7.8,12.7 13.0,11.5 14.5,6.4 19.9,6.8 22.9,2.4 27.8,4.3";

export function BrandMark({ size = 40, onDark = false, className }: { size?: number; onDark?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className}>
      <polygon points={CAP} fill={onDark ? "#1FA9DC" : "#0E1D2C"} strokeLinejoin="round" />
      <circle cx="32" cy="32" r="22" fill={onDark ? "#0E1D2C" : "#1FA9DC"} />
      <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d="M30 18v26M18.7 24.5l22.6 13M18.7 37.5l22.6-13" />
        <path d="M26.5 20.5 30 24l3.5-3.5M26.5 41.5 30 38l3.5 3.5" />
      </g>
      <circle cx="44" cy="20" r="4" fill="none" stroke="#F2A516" strokeWidth="2.6" />
    </svg>
  );
}

/** Nome escrito: "ZERO GRAU" com o sinal de grau em azul-gelo. */
export function Wordmark({ className, ampClass = "text-menta" }: { className?: string; ampClass?: string }) {
  return (
    <span className={className} style={{ fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: "0.01em" }}>
      ZERO<span className={ampClass}>°</span>GRAU
    </span>
  );
}
