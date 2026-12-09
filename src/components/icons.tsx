interface IconProps {
  className?: string
}

export function ChevronLeft({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M12.5 15l-5-5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronRight({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M7.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Crown({ rank, className = 'h-7 w-7' }: IconProps & { rank: number }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-label={`Hạng ${rank}`}>
      <path d="M2.5 7l5 4.5L12 4l4.5 7.5 5-4.5-2 13h-15z" fill="currentColor" />
      <text x="12" y="18" textAnchor="middle" fontSize="7" fontWeight="700" fill="#1e293b">
        {rank}
      </text>
    </svg>
  )
}
