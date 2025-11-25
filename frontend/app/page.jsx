import SignupWizard from "@/components/signup-wizard"

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent px-3 py-6 sm:px-6">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute top-1/3 -left-16 h-80 w-80 rounded-full bg-secondary/25 blur-3xl" />
        <div className="absolute bottom-0 right-10 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-5xl">
        <SignupWizard />
      </div>
    </main>
  )
}
