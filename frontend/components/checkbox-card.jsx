"use client"

export default function CheckboxCard({ label, icon, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`w-full h-full p-4 rounded-2xl border-2 text-center transition-all duration-200 flex flex-col items-center justify-between gap-3 ${
        checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
      }`}
    >
      <span className="text-2xl sm:text-3xl">{icon}</span>
      <span className="font-semibold text-foreground text-sm sm:text-base leading-tight break-words">{label}</span>
      <span
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
          checked ? "border-primary bg-primary" : "border-border bg-background"
        }`}
      >
        {checked && (
          <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
    </button>
  )
}
