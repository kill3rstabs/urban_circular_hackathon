"use client"

import { Button } from "@/components/ui/button"

export default function HomeSizeStep({ formData, updateFormData, onNext, onBack }) {
  const isNonResidential = formData.userType === "non-residential"

  const handleSelect = (value) => {
    updateFormData("homeSize", value)
  }

  const canContinue = formData.homeSize !== ""

  const residentialSizes = [
    {
      value: "small",
      title: "Small",
      description: "Up to 100 m² (1,000 sq ft)",
      icon: "🏠",
    },
    {
      value: "medium",
      title: "Medium",
      description: "100 - 200 m² (1,000 - 2,000 sq ft)",
      icon: "🏡",
    },
    {
      value: "large",
      title: "Large",
      description: "200 - 300 m² (2,000 - 3,000 sq ft)",
      icon: "🏘️",
    },
    {
      value: "xlarge",
      title: "Extra Large",
      description: "Over 300 m² (3,000+ sq ft)",
      icon: "🏰",
    },
  ]

  const nonResidentialSizes = [
    {
      value: "small",
      title: "Small",
      description: "Up to 500 m² (5,000 sq ft)",
      icon: "🏢",
    },
    {
      value: "medium",
      title: "Medium",
      description: "500 - 2,000 m² (5,000 - 20,000 sq ft)",
      icon: "🏬",
    },
    {
      value: "large",
      title: "Large",
      description: "2,000 - 5,000 m² (20,000 - 50,000 sq ft)",
      icon: "🏭",
    },
    {
      value: "xlarge",
      title: "Enterprise",
      description: "Over 5,000 m² (50,000+ sq ft)",
      icon: "🌆",
    },
  ]

  const sizes = isNonResidential ? nonResidentialSizes : residentialSizes

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-border">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-foreground mb-2 text-balance">
          {isNonResidential ? "Building size" : "Size of your home"}
        </h2>
        <p className="text-sm sm:text-lg text-muted-foreground">
          Approximately how big is your {isNonResidential ? "property" : "home"}?
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {sizes.map((size) => (
          <button
            key={size.value}
            onClick={() => handleSelect(size.value)}
            className={`p-4 sm:p-6 rounded-xl border-2 text-left transition-all duration-200 ${
              formData.homeSize === size.value
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/50"
            }`}
          >
            <div className="text-2xl sm:text-3xl mb-2">{size.icon}</div>
            <h3 className="font-semibold text-foreground text-base sm:text-lg mb-1">{size.title}</h3>
            <p className="text-muted-foreground text-sm">{size.description}</p>
          </button>
        ))}
      </div>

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
