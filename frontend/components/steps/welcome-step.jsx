"use client"

import { Button } from "@/components/ui/button"

export default function WelcomeStep({ onNext }) {
  return (
    <div className="text-center py-6 sm:py-12">
      <div className="mb-6 sm:mb-8">
        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 sm:w-16 sm:h-16 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-3 sm:mb-4 text-balance">
          Welcome to GasFree Connect
        </h1>
        <p className="text-base sm:text-xl text-muted-foreground max-w-md mx-auto leading-relaxed text-pretty">
          We help you find the best gas-free solutions for your home or business. Let&apos;s get started!
        </p>
      </div>

      <div className="bg-muted/50 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 max-w-md mx-auto">
        <h2 className="font-semibold text-foreground mb-3 text-base sm:text-lg">What to expect:</h2>
        <ul className="text-left space-y-2 sm:space-y-3">
          {[
            "A few simple questions about your current setup",
            "Takes about 3-5 minutes to complete",
            "We'll match you with the best solutions",
          ].map((item, index) => (
            <li key={index} className="flex items-start gap-3 text-sm sm:text-base text-muted-foreground">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-primary flex-shrink-0 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <Button
        onClick={onNext}
        size="lg"
        className="w-full sm:w-auto min-h-14 sm:min-h-16 text-lg sm:text-xl px-8 sm:px-12 rounded-xl font-semibold"
      >
        Get Started
        <svg className="w-5 h-5 sm:w-6 sm:h-6 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </Button>
    </div>
  )
}
