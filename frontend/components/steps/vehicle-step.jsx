"use client"

import { Button } from "@/components/ui/button"
import SelectionCard from "../selection-card"

export default function VehicleStep({ formData, updateFormData, onNext, onBack }) {
  const handleSelect = (value) => {
    updateFormData("hasGasVehicle", value)
  }

  const canContinue = formData.hasGasVehicle !== ""

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-border">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-3xl font-bold text-foreground mb-2 text-balance">
          Do you have a gas-powered vehicle?
        </h2>
        <p className="text-sm sm:text-lg text-muted-foreground">
          This helps us provide complete energy transition recommendations
        </p>
      </div>

      <div className="grid gap-4 sm:gap-6">
        <SelectionCard
          icon={
            <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 7h8m-8 4h8M5 11V7a2 2 0 012-2h10a2 2 0 012 2v4M5 11h14M5 11l-1 6h16l-1-6M7 17v2m10-2v2"
              />
            </svg>
          }
          title="Yes, I have a gas/petrol vehicle"
          description="Car, motorcycle, or other gas-powered vehicle"
          selected={formData.hasGasVehicle === "yes"}
          onClick={() => handleSelect("yes")}
        />

        <SelectionCard
          icon={
            <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          title="No gas vehicle"
          description="I use electric, hybrid, public transport, or don't drive"
          selected={formData.hasGasVehicle === "no"}
          onClick={() => handleSelect("no")}
        />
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
          Complete Signup
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </Button>
      </div>
    </div>
  )
}
