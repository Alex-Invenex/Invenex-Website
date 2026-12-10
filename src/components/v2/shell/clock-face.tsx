// An analogue clock face, as in the mockup footer.
export function ClockFace({ h, m }: { h: number; m: number }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="20" y1="3.5" x2="20" y2={i % 3 ? 5 : 6.5} stroke="#0E0E0E" strokeWidth="1.2" transform={`rotate(${i * 30} 20 20)`} />
      ))}
      <line x1="20" y1="20" x2="20" y2="11" stroke="#0E0E0E" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m / 2} 20 20)`} />
      <line x1="20" y1="20" x2="20" y2="6.5" stroke="#0E0E0E" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${m * 6} 20 20)`} />
      <circle cx="20" cy="20" r="1.8" fill="#0E0E0E" />
    </svg>
  )
}
