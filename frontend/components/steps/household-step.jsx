"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

export default function HouseholdStep({ formData, updateFormData, onNext, onBack }) {
  const isNonResidential = formData.userType === "non-residential"

  const canContinue = isNonResidential ? formData.occupants !== "" : formData.adults !== ""

  const NumberSelector = ({ value, onChange, min = 0, max = 10 }) => {
    const numValue = Number.parseInt(value) || 0

    return (
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, numValue - 1).toString())}
          disabled={numValue <= min}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-border bg-background flex items-center justify-center text-2xl font-semibold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease"
        >
          −
        </button>
        <div className="w-20 sm:w-24 text-center">
          <span className="text-4xl sm:text-5xl font-bold text-foreground">{numValue}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, numValue + 1).toString())}
          disabled={numValue >= max}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-border bg-background flex items-center justify-center text-2xl font-semibold text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase"
        >
          +
        </button>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-border">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-foreground mb-2 text-balance">
          {isNonResidential ? "Number of occupants" : "Who lives with you?"}
        </h2>
        <p className="text-sm sm:text-lg text-muted-foreground">
          {isNonResidential
            ? "Approximately how many people work at this location?"
            : "This helps us estimate your energy needs"}
        </p>
      </div>

      {isNonResidential ? (
        <div className="space-y-4">
          <Label className="text-base sm:text-lg font-medium text-foreground block text-center mb-4">
            Number of employees/occupants
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["1-10", "11-50", "51-200", "200+"].map((range) => (
              <button
                key={range}
                onClick={() => updateFormData("occupants", range)}
                className={`p-4 sm:p-6 rounded-xl border-2 text-center transition-all duration-200 ${
                  formData.occupants === range
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <span className="font-semibold text-foreground text-lg sm:text-xl">{range}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div>
            <Label className="text-base sm:text-lg font-medium text-foreground block text-center mb-4">
              Number of Adults
            </Label>
            <NumberSelector
              value={formData.adults}
              onChange={(val) => updateFormData("adults", val)}
              min={1}
              max={10}
            />
          </div>

          <div className="border-t border-border pt-8">
            <Label className="text-base sm:text-lg font-medium text-foreground block text-center mb-4">
              Number of Children
            </Label>
            <NumberSelector
              value={formData.children}
              onChange={(val) => updateFormData("children", val)}
              min={0}
              max={10}
            />
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6 sm:mt-8">
        <Button
          variant="outline"
          onClick={onBack}
          size="lg"
          className="min-h-12 sm:min-h-14 text-base sm:text-lg rounded-xl order-2 sm:order-1 bg-transparent"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
          </svg>
          Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!canContinue}
          size="lg"
          className="flex-1 min-h-12 sm:min-h-14 text-base sm:text-lg rounded-xl font-semibold order-1 sm:order-2"
        >
          Continue
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
