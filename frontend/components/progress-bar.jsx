export default function ProgressBar({ currentStep, totalSteps }) {
  const progress = ((currentStep - 1) / (totalSteps - 1)) * 100

  return (
    <div className="px-4 py-3 sm:py-4">
      <div className="mx-auto max-w-2xl rounded-2xl border border-primary/10 bg-card/80 px-4 py-3 shadow-sm backdrop-blur">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground sm:text-base">
            Step {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-muted-foreground sm:text-base">{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 rounded-full bg-muted sm:h-3">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(progress, 5)}%`,
              background: "linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)",
              boxShadow: "0 0 12px rgba(140, 99, 217, 0.35)",
            }}
          />
        </div>
      </div>
    </div>
  )
}
