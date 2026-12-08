// The four steps at the top of the How it works page. (The name is kept from when
// each step had an animation; they are now plain numbered cards, like NamBuyer.)

export function AnimatedStepsSection({ freeLaunch = false }: { freeLaunch?: boolean }) {
  const steps = [
    {
      title: "List or browse",
      text: "List your property for free, or browse properties across Namibia and South Africa.",
    },
    {
      title: "Connect directly",
      text: "Buyers and sellers talk to each other through PropLinka's messages.",
    },
    {
      title: "Choose a conveyancer",
      text: "Pick a verified lawyer to handle the contract and the transfer.",
    },
    {
      title: "Keep the savings",
      text: freeLaunch
        ? "No agent commission and no PropLinka fee during our launch. You keep the savings."
        : "Pay a small platform fee at closing and save 50-70% compared to traditional agent commissions.",
    },
  ]

  return (
    <section className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-8">Four simple steps</h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-stone-200 bg-white p-6">
              <span className="font-display text-3xl font-bold text-brand-600">{i + 1}</span>
              <h3 className="mt-2 text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-stone-600 leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
