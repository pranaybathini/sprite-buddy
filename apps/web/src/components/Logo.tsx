/** The Sprite Buddy mark: Blip's face, a round teal body with a sprout. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 5.5c0-2 1.6-3 3.8-3 0 2-1.4 3.2-3.8 3.2z" fill="#4ade80" stroke="#0b5a4f" strokeWidth="1.2" />
      <circle cx="16" cy="18" r="11.5" fill="#2dd4bf" stroke="#0b5a4f" strokeWidth="1.6" />
      <ellipse cx="16" cy="21" rx="6.5" ry="5.5" fill="#bff7ea" />
      <circle cx="12.2" cy="16" r="1.9" fill="#0b2b27" />
      <circle cx="19.8" cy="16" r="1.9" fill="#0b2b27" />
      <path d="M13.5 20.2c1.4 1.3 3.6 1.3 5 0" fill="none" stroke="#0b2b27" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
