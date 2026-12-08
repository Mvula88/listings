import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, MapPin, Clock, ArrowRight, Send } from "lucide-react"
import { AuthHeaderServer } from "@/components/layout/auth-header-server"
import { PageFooter } from "@/components/layout/page-footer"
import { PageIntro } from "@/components/layout/page-intro"
import { ScrollToTop } from "@/components/ui/scroll-to-top"

// TODO: replace placeholder contact details. The phone numbers (+27 21 555 0123,
// +264 61 555 0123), office addresses and @proplinka.com emails below are placeholders
// or on a domain the owner no longer controls.
const offices = [
  {
    name: "South Africa office",
    lines: ["123 Main Road", "Sea Point", "Cape Town, 8005", "South Africa"],
    phone: "+27 21 555 0123",
    email: "za@proplinka.com",
  },
  {
    name: "Namibia office",
    lines: ["456 Independence Avenue", "Windhoek Central", "Windhoek, 9000", "Namibia"],
    phone: "+264 61 555 0123",
    email: "na@proplinka.com",
  },
]

const cardClass = "rounded-xl border border-stone-200 bg-white p-6"
const iconTile = "w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center"

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-page">
      <AuthHeaderServer />

      <PageIntro
        title="Contact us"
        text="We're here to help with any questions about buying, selling, or using PropLinka."
      />

      {/* Contact options */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* TODO: replace placeholder contact details */}
          <div className="grid gap-5 md:grid-cols-3">
            <div className={cardClass}>
              <div className={iconTile}>
                <Mail className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Email support</h3>
              <p className="mt-1 text-sm text-stone-600">Get help via email within 24 hours</p>
              <a
                href="mailto:support@proplinka.com"
                className="mt-3 inline-block font-semibold text-brand-700 hover:text-brand-800"
              >
                support@proplinka.com
              </a>
            </div>
            <div className={cardClass}>
              <div className={iconTile}>
                <Clock className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Live chat</h3>
              <p className="mt-1 text-sm text-stone-600">Chat with our team during business hours</p>
              <p className="mt-3 text-sm font-semibold text-ink">Mon-Fri: 8:00 AM - 6:00 PM SAST</p>
            </div>
            <div className={cardClass}>
              <div className={iconTile}>
                <Phone className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">Phone support</h3>
              <p className="mt-1 text-sm text-stone-600">Speak directly with our support team</p>
              <p className="mt-3 text-sm font-semibold text-ink">
                SA: +27 21 555 0123
                <br />
                NA: +264 61 555 0123
              </p>
            </div>
          </div>

          {/* Contact form */}
          <div className="mt-10 max-w-2xl rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Send us a message</h2>
            <p className="mt-2 text-stone-600">
              Fill out the form below and we&apos;ll get back to you as soon as possible.
            </p>
            <form className="mt-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" placeholder="John" required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" placeholder="Doe" required className="h-11" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="john@example.com" required className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <select
                  id="subject"
                  className="w-full h-11 px-3 py-2 border border-input rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                  required
                >
                  <option value="">Select a topic</option>
                  <option value="buying">Buying a property</option>
                  <option value="selling">Selling a property</option>
                  <option value="legal">Legal/Conveyancing questions</option>
                  <option value="technical">Technical support</option>
                  <option value="billing">Billing and payments</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us how we can help..."
                  rows={5}
                  required
                  className="resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 py-3 text-[15px] font-semibold text-white transition-colors"
              >
                <Send className="h-4 w-4" />
                Send message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Offices */}
      <section className="py-12 sm:py-16 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Our offices</h2>
          {/* TODO: replace placeholder contact details */}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {offices.map((office) => (
              <div key={office.name} className={cardClass}>
                <div className="flex items-center gap-3">
                  <div className={iconTile}>
                    <MapPin className="h-5 w-5 text-brand-600" />
                  </div>
                  <h3 className="text-lg font-bold text-ink">{office.name}</h3>
                </div>
                <div className="mt-4 space-y-1 text-sm text-stone-600">
                  {office.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-stone-200 space-y-1 text-sm">
                  <p>
                    <span className="font-semibold text-ink">Phone:</span>{" "}
                    <span className="text-stone-600">{office.phone}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-ink">Email:</span>{" "}
                    <a href={`mailto:${office.email}`} className="text-brand-700 hover:text-brand-800">
                      {office.email}
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick answers */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Looking for quick answers?</h2>
          <p className="mt-3 max-w-xl text-[17px] sm:text-lg text-white/85 leading-relaxed">
            Check our frequently asked questions for instant help.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 rounded-xl bg-fresh-300 hover:bg-fresh-400 text-brand-950 font-semibold px-6 py-3.5"
            >
              See the questions <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 hover:bg-white/10 text-white font-semibold px-6 py-3.5"
            >
              Browse properties
            </Link>
          </div>
        </div>
      </section>

      <PageFooter />
      <ScrollToTop />
    </div>
  )
}
