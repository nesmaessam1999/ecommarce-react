import type { ReactNode } from "react";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { SocialIcon } from "@/components/layout/site-footer";
import { Icon, type IconName } from "@/components/shared/icon";
import { Container } from "@/components/ui/container";

type ContactCardProps = {
  children: ReactNode;
  description: string;
  icon: IconName;
  title: string;
};

function ContactCard({
  children,
  description,
  icon,
  title,
}: ContactCardProps) {
  return (
    <article className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
        <Icon className="h-6 w-6" name={icon} />
      </span>
      <div>
        <h2 className="mb-1 font-semibold text-gray-900">{title}</h2>
        {description ? (
          <p className="mb-2 text-sm text-gray-500">{description}</p>
        ) : null}
        <div className="text-sm leading-6 text-gray-700">{children}</div>
      </div>
    </article>
  );
}

const contactSocials = ["facebook", "twitter", "instagram", "linkedin"] as const;

export default function ContactPage() {
  return (
    <main className="min-h-screen flex-1 bg-gray-50/50">
      <section className="bg-linear-to-br from-brand-600 via-brand-500 to-emerald-400 text-white">
        <Container className="!px-4 py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
            <Link
              className="text-white/80 transition-colors hover:text-white"
              href="/"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Contact Us</span>
          </nav>

          <div className="mt-6 flex items-center gap-5">
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-xl ring-1 ring-white/30 backdrop-blur-sm">
              <Icon className="h-8 w-8" name="headset" />
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Contact Us
              </h1>
              <p className="mt-1 max-w-2xl text-base leading-6 text-white/80">
                We&apos;d love to hear from you. Get in touch with our team.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="Contact information and message form">
        <Container className="!px-4 py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6">
              <ContactCard
                description="Mon-Fri from 8am to 6pm"
                icon="phone"
                title="Phone"
              >
                <a
                  className="transition-colors hover:text-brand-700"
                  href="tel:+18001234567"
                >
                  +1 (800) 123-4567
                </a>
              </ContactCard>

              <ContactCard
                description="We'll respond within 24 hours"
                icon="mail"
                title="Email"
              >
                <a
                  className="transition-colors hover:text-brand-700"
                  href="mailto:support@freshcart.com"
                >
                  support@freshcart.com
                </a>
              </ContactCard>

              <ContactCard
                description=""
                icon="map-pin"
                title="Office"
              >
                <p>
                  123 Commerce Street
                  <br />
                  New York, NY 10001
                  <br />
                  United States
                </p>
              </ContactCard>

              <ContactCard
                description=""
                icon="clock"
                title="Business Hours"
              >
                <p>Monday - Friday: 8am - 6pm</p>
                <p>Saturday: 9am - 4pm</p>
                <p>Sunday: Closed</p>
              </ContactCard>

              <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-4 font-semibold text-gray-900">Follow Us</h2>
                <div className="flex items-center gap-3">
                  {contactSocials.map((platform) => (
                    <a
                      aria-label={platform}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-brand-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                      href="#"
                      key={platform}
                    >
                      <SocialIcon platform={platform} />
                    </a>
                  ))}
                </div>
              </article>
            </div>

            <div className="lg:col-span-2">
              <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                    <Icon className="h-6 w-6" name="mail" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Send us a Message
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Fill out the form and we&apos;ll get back to you
                    </p>
                  </div>
                </div>
                <ContactForm />
              </article>

              <aside className="mt-6 rounded-2xl border border-brand-100 bg-brand-50 p-6">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
                    <Icon className="h-6 w-6" name="circle-help" />
                  </span>
                  <div>
                    <h2 className="mb-1 font-semibold text-gray-900">
                      Looking for quick answers?
                    </h2>
                    <p className="mb-3 text-sm leading-6 text-gray-600">
                      Check out our Help Center for frequently asked questions
                      about orders, shipping, returns, and more.
                    </p>
                    <Link
                      className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 transition-colors hover:text-brand-800"
                      href="/help"
                    >
                      Visit Help Center
                      <Icon className="h-4 w-4" name="arrow-right" />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </Container>
      </section>

    </main>
  );
}
