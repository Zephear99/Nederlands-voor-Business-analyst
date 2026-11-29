/** Logo : tulipe bordeaux sur tige vert sapin (couleurs du thème, suit le mode sombre). */
export function TulipPaths() {
  return (
    <>
      <path d="M32 35v20" stroke="var(--accent)" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d="M31.5 53c-8-1.5-13.5-7.5-14.5-16 7.5 1.5 13 7 14.5 16Z" fill="var(--accent)" />
      <path d="M32.5 47.5c6-1.8 11-6.6 12.6-13.5-7 .8-11.6 5.8-12.6 13.5Z" fill="var(--accent)" />
      <path d="M19.5 15.5 26 21.5l6-10.5 6 10.5 6.5-6c2 14-4.2 21-12.5 21s-14.5-7-12.5-21Z" fill="var(--red)" />
      <path d="M32 11l-6 10.5c.6 7.4 2.8 12.6 6 15 3.2-2.4 5.4-7.6 6-15L32 11Z" fill="var(--red-hover)" opacity=".55" />
    </>
  )
}

export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="var(--accent-soft)" />
      <g transform="translate(32 33) scale(1.18) translate(-32 -33)"><TulipPaths /></g>
    </svg>
  )
}
