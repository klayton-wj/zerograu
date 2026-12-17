const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Logo da Zero Grau: floco de gelo com o nome (arte da marca, public/logo-zerograu*.png). */
export function BrandMark({ size = 40, className }: { size?: number; onDark?: boolean; className?: string }) {
  const src = size > 120 ? "logo-zerograu.png" : "logo-zerograu-160.png";
  return <img src={`${base}/${src}`} alt="" width={size} height={size} className={className} style={{ width: size, height: size, objectFit: "contain" }} />;
}

/** Nome escrito: "ZERO GRAU" com o sinal de grau em azul-gelo. */
export function Wordmark({ className, ampClass = "text-menta" }: { className?: string; ampClass?: string }) {
  return (
    <span className={className} style={{ fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: "0.01em" }}>
      ZERO<span className={ampClass}>°</span>GRAU
    </span>
  );
}
