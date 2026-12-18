import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SupportDeskIllustration } from "@/components/shared/KorakIllustrations";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { ROUTES } from "@/config/navigation";

const linkClass =
  "rounded-md font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactSection() {
  const { title, description, email, whatsapp } = GUEST_CONTENT.contact;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-b border-border bg-muted-surface py-14 sm:py-18 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="grid items-center gap-10 rounded-[20px] border border-border bg-card p-8 shadow-xs sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-xs font-semibold tracking-wider text-primary-text uppercase">
              Customer Care
            </p>
            <h2
              id="contact-heading"
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {title}
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-foreground">
              {email && (
                <li>
                  Email:{" "}
                  <a href={`mailto:${email}`} className={linkClass}>
                    {email}
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  WhatsApp:{" "}
                  <a href={`https://wa.me/${whatsapp}`} className={linkClass}>
                    Message us
                  </a>
                </li>
              )}
              <li>
                Already a customer?{" "}
                <Link href={ROUTES.SUPPORT} className={linkClass}>
                  Open a support ticket
                </Link>
              </li>
            </ul>
            <div className="pt-2">
              <Button asChild size="default" className="rounded-lg">
                <Link href={ROUTES.SUPPORT}>
                  <span>Visit Support Center</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-4 lg:flex">
            <SupportDeskIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
