import Link from "next/link";
import { GUEST_CONTENT } from "@/config/guest-content";
import { ROUTES } from "@/config/navigation";

const linkClass =
  "rounded-[10px] font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ContactSection() {
  const { title, description, email, whatsapp } = GUEST_CONTENT.contact;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="contact-heading" className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{description}</p>
        <ul className="mt-8 space-y-3 text-sm text-foreground">
          {email && (
            <li>
              Email: <a href={`mailto:${email}`} className={linkClass}>{email}</a>
            </li>
          )}
          {whatsapp && (
            <li>
              WhatsApp: <a href={`https://wa.me/${whatsapp}`} className={linkClass}>Message us</a>
            </li>
          )}
          <li>
            Already a customer? <Link href={ROUTES.SUPPORT} className={linkClass}>Open a support ticket</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}