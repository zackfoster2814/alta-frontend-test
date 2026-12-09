interface Props {
  message: string
  hint: string
  onRetry?: () => void
  small?: boolean
}

export function StatusBox({ message, hint, onRetry, small = false }: Props) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 rounded-lg bg-white text-center text-slate-800 ${
        small ? 'px-4 py-3' : 'px-6 py-10'
      }`}
    >
      <p className="text-sm font-bold">{message}</p>
      <p className="text-xs text-slate-400">{hint}</p>
      {onRetry && (
        <button
          className="mt-2 rounded-lg bg-slate-800 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-300 hover:text-slate-800"
          onClick={onRetry}
        >
          Thử lại
        </button>
      )}
    </div>
  )
}
