"use client"

import { Button } from "@/components/ui/button"
import CheckboxCard from "../checkbox-card"

const COOKING_OPTIONS = [
  { id: "gas-oven", label: "Gas Oven", icon: "🍳" },
  { id: "gas-stove", label: "Gas Stove", icon: "🔥" },
  { id: "grill", label: "Gas Grill", icon: "🥩" },
]

const HEATING_WATER_OPTIONS = [
  { id: "gas-boiler", label: "Gas Boiler", icon: "💧" },
  { id: "heater", label: "Gas Water Heater", icon: "🚿" },
]

const HEATING_HOME_OPTIONS = [
  { id: "radiator", label: "Gas Radiator", icon: "🌡️" },
  { id: "portable-heater", label: "Portable Gas Heater", icon: "♨️" },
  { id: "underfloor", label: "Underfloor Heating", icon: "🏠" },
]

export default function GasUsageStep({ formData, updateFormData, onNext, onBack }) {
  const isNonResidential = formData.userType === "non-residential"

  const toggleOption = (category, optionId) => {
    const current = formData[category] || []
    const updated = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId]
    updateFormData(category, updated)
  }

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-border">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-foreground mb-2 text-balance">Current gas appliances</h2>
        <p className="text-sm sm:text-lg text-muted-foreground">
          Select all gas appliances you currently use {isNonResidential ? "in your business" : "at home"}
        </p>
      </div>

      <div className="space-y-6 sm:space-y-8">
        {/* Cooking */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
                />
              </svg>
            </span>
            Cooking
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {COOKING_OPTIONS.map((option) => (
              <CheckboxCard
                key={option.id}
                label={option.label}
                icon={option.icon}
                checked={(formData.cookingGas || []).includes(option.id)}
                onChange={() => toggleOption("cookingGas", option.id)}
              />
            ))}
          </div>
        </div>

        {/* Heating Water */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
            </span>
            Heating Water
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HEATING_WATER_OPTIONS.map((option) => (
              <CheckboxCard
                key={option.id}
                label={option.label}
                icon={option.icon}
                checked={(formData.heatingWaterGas || []).includes(option.id)}
                onChange={() => toggleOption("heatingWaterGas", option.id)}
              />
            ))}
          </div>
        </div>

        {/* Heating Home/Space */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            </span>
            Heating {isNonResidential ? "Space" : "Home"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {HEATING_HOME_OPTIONS.map((option) => (
              <CheckboxCard
                key={option.id}
                label={option.label}
                icon={option.icon}
                checked={(formData.heatingHomeGas || []).includes(option.id)}
                onChange={() => toggleOption("heatingHomeGas", option.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="text-muted-foreground text-sm mt-4 text-center">
        Don&apos;t worry if you&apos;re not sure — you can skip items
      </p>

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
