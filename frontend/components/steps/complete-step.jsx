"use client"

import { Button } from "@/components/ui/button"

export default function CompleteStep({ formData, onRestart, onSubmit, isSubmitting, errorMessage }) {
  const gasAppliances = [...formData.cookingGas, ...formData.heatingWaterGas, ...formData.heatingHomeGas]

  return (
    <div className="text-center py-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 sm:w-16 sm:h-16 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-3 sm:mb-4 text-balance">Profile Complete!</h1>
        <p className="text-base sm:text-xl text-muted-foreground max-w-md mx-auto leading-relaxed text-pretty">
          Thank you, {formData.name}! We&apos;re analyzing your information to find the best gas-free solutions for you.
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-card rounded-2xl p-5 sm:p-8 shadow-sm border border-border text-left max-w-md mx-auto mb-6 sm:mb-8">
        <h2 className="font-semibold text-foreground mb-4 text-base sm:text-lg flex items-center gap-2">
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          Your Profile Summary
        </h2>
        <div className="space-y-3 text-sm sm:text-base">
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Property Type</span>
            <span className="font-medium text-foreground capitalize">{formData.userType}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Housing</span>
            <span className="font-medium text-foreground capitalize">{formData.housingType}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Size</span>
            <span className="font-medium text-foreground capitalize">{formData.homeSize}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Ownership</span>
            <span className="font-medium text-foreground capitalize">{formData.ownership}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-border">
            <span className="text-muted-foreground">Gas Appliances</span>
            <span className="font-medium text-foreground">{gasAppliances.length} found</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-muted-foreground">Gas Vehicle</span>
            <span className="font-medium text-foreground capitalize">{formData.hasGasVehicle}</span>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-primary/5 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 max-w-md mx-auto">
        <h2 className="font-semibold text-foreground mb-3 text-base sm:text-lg">What happens next?</h2>
        <ul className="text-left space-y-2 sm:space-y-3">
          {[
            "We'll match you with certified installers in your area",
            "You'll receive personalized recommendations via email",
            "A specialist will contact you within 24-48 hours",
          ].map((item, index) => (
            <li key={index} className="flex items-start gap-3 text-sm sm:text-base text-muted-foreground">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-medium">
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        {errorMessage && <p className="text-sm text-destructive font-medium text-left">{errorMessage}</p>}
        <Button
          size="lg"
          className="w-full min-h-14 sm:min-h-16 text-lg sm:text-xl rounded-xl font-semibold"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          Go to Dashboard
          <svg className="w-5 h-5 sm:w-6 sm:h-6 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          {isSubmitting && (
            <span className="ml-2 text-sm font-normal text-primary-foreground/80">...</span>
          )}
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={onRestart}
          className="w-full min-h-12 text-base rounded-xl bg-transparent"
        >
          Start Over
        </Button>
      </div>
    </div>
  )
}
