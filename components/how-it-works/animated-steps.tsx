import { Eyebrow, Accent, section, sectionInner, h2Class } from "@/components/site/brand"

// The four steps at the top of the How it works page. (The name is kept from when
// each step had an animation; they are now numbered rows in the /sell style.)

export function AnimatedStepsSection({ freeLaunch = false }: { freeLaunch?: boolean }) {
  const steps = [
    {
      title: "List or browse",
      text: "List your property for free, or browse properties across Namibia and South Africa.",
    },
    {
      title: "Connect directly",
      text: "Buyers and sellers talk to each other through Propzuri's messages.",
    },
    {
      title: "Choose a conveyancer",
      text: "Pick a verified lawyer to handle the contract and the transfer.",
    },
    {
      title: "Keep the savings",
      text: freeLaunch
        ? "No agent commission, and no Propzuri fee on completed deals at the moment. You keep the savings."
        : "Pay a small platform fee at closing instead of a full agent commission.",
    },
  ]

  return (
    <section className={section}>
      <div className={sectionInner}>
        <Eyebrow>The short version</Eyebrow>
        <h2 className={`mt-4 ${h2Class}`}>
          Four steps. <Accent>No agent.</Accent>
        </h2>
        <ol className="mt-10 grid md:grid-cols-2 md:gap-x-10 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-hairline py-6 md:border-t-2 md:border-navy">
              <span className="text-[44px] font-bold leading-none tracking-[-0.04em] text-brand-700">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-[20px] font-semibold text-navy">{step.title}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-graphite">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
