"use client"

import { Button } from "@/components/ui/button"
import SelectionCard from "../selection-card"

export default function HousingStep({ formData, updateFormData, onNext, onBack }) {
  const isNonResidential = formData.userType === "non-residential"

  const handleSelect = (value) => {
    updateFormData("housingType", value)
  }

  const canContinue = formData.housingType !== ""

  const residentialOptions = [
    {
      value: "house",
      title: "House",
      description: "Detached, semi-detached, or terraced house",
      icon: (
        <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
          />
        </svg>
      ),
    },
    {
      value: "apartment",
      title: "Apartment",
      description: "Flat, unit, or apartment in a building",
      icon: (
        <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
  ]

  const nonResidentialOptions = [
    {
      value: "office",
      title: "Office Building",
      description: "Office space or commercial building",
      icon: (
        <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
    {
      value: "retail",
      title: "Retail / Restaurant",
      description: "Shop, restaurant, or hospitality venue",
      icon: (
        <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      ),
    },
    {
      value: "warehouse",
      title: "Industrial / Warehouse",
      description: "Factory, warehouse, or industrial facility",
      icon: (
        <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"
          />
        </svg>
      ),
    },
  ]

  const options = isNonResidential ? nonResidentialOptions : residentialOptions

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-border">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-foreground mb-2 text-balance">
          {isNonResidential ? "Type of business property" : "Type of home"}
        </h2>
        <p className="text-sm sm:text-lg text-muted-foreground">
          Select the option that best describes your {isNonResidential ? "business property" : "home"}
        </p>
      </div>

      <div className="grid gap-4 sm:gap-6">
        {options.map((option) => (
          <SelectionCard
            key={option.value}
            icon={option.icon}
            title={option.title}
            description={option.description}
            selected={formData.housingType === option.value}
            onClick={() => handleSelect(option.value)}
          />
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
