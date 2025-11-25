"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { signupUser } from "@/lib/api"
import WelcomeStep from "./steps/welcome-step"
import AccountStep from "./steps/account-step"
import UserTypeStep from "./steps/user-type-step"
import GasUsageStep from "./steps/gas-usage-step"
import HousingStep from "./steps/housing-step"
import HomeSizeStep from "./steps/home-size-step"
import OwnershipStep from "./steps/ownership-step"
import HouseholdStep from "./steps/household-step"
import VehicleStep from "./steps/vehicle-step"
import CompleteStep from "./steps/complete-step"
import ProgressBar from "./progress-bar"

const RESIDENTIAL_STEPS = [
  "welcome",
  "account",
  "userType",
  "gasUsage",
  "housing",
  "homeSize",
  "ownership",
  "household",
  "vehicle",
  "complete",
]

const NON_RESIDENTIAL_STEPS = [
  "welcome",
  "account",
  "userType",
  "gasUsage",
  "housing",
  "homeSize",
  "ownership",
  "household",
  "vehicle",
  "complete",
]

export default function SignupWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({
    // Account info
    name: "",
    email: "",
    password: "",
    // User type
    userType: "", // "residential" or "non-residential"
    // Gas usage
    cookingGas: [],
    heatingWaterGas: [],
    heatingHomeGas: [],
    // Housing
    housingType: "", // "house" or "apartment" / "building"
    // Home size
    homeSize: "",
    // Ownership
    ownership: "", // "own" or "rent"
    // Household
    adults: "",
    children: "",
    // Or for non-residential
    occupants: "",
    // Vehicle
    hasGasVehicle: "", // "yes" or "no"
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const steps = formData.userType === "non-residential" ? NON_RESIDENTIAL_STEPS : RESIDENTIAL_STEPS

  const updateFormData = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  const goToStep = (stepIndex) => {
    setCurrentStep(stepIndex)
  }

  const handleComplete = async () => {
    setSubmitError("")
    setIsSubmitting(true)
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        answers: formData,
      }
      const response = await signupUser(payload)
      if (typeof window !== "undefined") {
        localStorage.setItem("gfc_user", JSON.stringify(response.user))
      }
      router.push("/dashboard")
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStep = () => {
    const stepName = steps[currentStep]

    switch (stepName) {
      case "welcome":
        return <WelcomeStep onNext={nextStep} />
      case "account":
        return <AccountStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "userType":
        return <UserTypeStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "gasUsage":
        return <GasUsageStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "housing":
        return <HousingStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "homeSize":
        return <HomeSizeStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "ownership":
        return <OwnershipStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "household":
        return <HouseholdStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "vehicle":
        return <VehicleStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />
      case "complete":
        return (
          <CompleteStep
            formData={formData}
            onSubmit={handleComplete}
            isSubmitting={isSubmitting}
            errorMessage={submitError}
            onRestart={() => {
              setCurrentStep(0)
              setFormData({
                name: "",
                email: "",
                password: "",
                userType: "",
                cookingGas: [],
                heatingWaterGas: [],
                heatingHomeGas: [],
                housingType: "",
                homeSize: "",
                ownership: "",
                adults: "",
                children: "",
                occupants: "",
                hasGasVehicle: "",
              })
            }}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Full Width Navbar */}
      <header className="w-full border-b border-border/40 bg-card/90 px-4 sm:px-6 lg:px-8 py-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/logo.png" 
              alt="Renewv8" 
              className="h-9 sm:h-11 w-auto"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="hidden sm:inline-flex rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-primary">
              European University Alliance
            </span>
            <span className="rounded-full border border-secondary/30 bg-secondary/5 px-3 py-1.5 text-secondary">
              Gas-free by 2040
            </span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-4 pt-4">
        {/* Progress Bar */}
        {currentStep > 0 && currentStep < steps.length - 1 && (
          <div className="px-4">
            <ProgressBar currentStep={currentStep} totalSteps={steps.length - 2} />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-xl">{renderStep()}</div>
        </div>
      </div>
    </div>
  )
}
