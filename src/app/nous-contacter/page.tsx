"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EligibilityForm } from "@/components/eligibility-form";
import { Reveal } from "@/components/reveal";

type ContactSettings = {
  contactEmail: string;
  whatsapp: string;
  address: string;
  replyHours: string;
};

const DEFAULTS: ContactSettings = {
  contactEmail: "contact@tukkiconsulting.com",
  whatsapp: "+221 78 128 10 08",
  address: "Dakar, Sénégal",
  replyHours: "72",
};

export default function ContactPage() {
  const { lang } = useLanguage();
  const [live, setLive] = useState<ContactSettings>(DEFAULTS);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json?.settings) {
          setLive({
            contactEmail: json.settings.contactEmail || DEFAULTS.contactEmail,
            whatsapp: json.settings.whatsapp || DEFAULTS.whatsapp,
            address: json.settings.address || DEFAULTS.address,
            replyHours: json.settings.replyHours || DEFAULTS.replyHours,
          });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const t = {
    fr: {
      title: "Nous contacter",
      intro:
        "Une question sur votre visa, un devis ou un dossier en cours : écrivez-nous. Un conseiller Tukki vous répond depuis Dakar.",
      address: "Adresse",
      whatsapp: "WhatsApp",
      email: "E-mail",
      reply: "Délai de réponse",
      replyValue: `Sous ${live.replyHours} heures`,
    },
    en: {
      title: "Contact us",
      intro:
        "A question about your visa, a quote or a file in progress: write to us. A Tukki advisor replies from Dakar.",
      address: "Address",
      whatsapp: "WhatsApp",
      email: "Email",
      reply: "Reply time",
      replyValue: `Within ${live.replyHours} hours`,
    },
  }[lang];

  const waLink = "https://wa.me/" + live.whatsapp.replace(/[^0-9]/g, "");
  const addressLabel =
    lang === "fr" ? live.address : live.address.replace("Sénégal", "Senegal");

  const details = [
    { label: t.address, value: addressLabel },
    { label: t.whatsapp, value: live.whatsapp, href: waLink },
    { label: t.email, value: live.contactEmail, href: `mailto:${live.contactEmail}` },
    { label: t.reply, value: t.replyValue },
  ];

  return (
    <>
      <SiteHeader />

      <section
        className="relative overflow-hidden pt-28"
        style={{ background: "var(--surface-inverse)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 20% 30%, rgba(232, 78, 27,0.35), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-[1400px] px-6 pb-16 sm:px-10 lg:px-14 lg:pb-20">
          <Reveal>
            <p
              className="mb-5 text-[13px] font-semibold uppercase"
              style={{
                fontFamily: "var(--font-ui)",
                letterSpacing: "0.16em",
                color: "var(--c-cobalt-300)",
              }}
            >
              tukki CONSULTING
            </p>
            <h1
              className="mb-5 max-w-[16ch] text-[clamp(2.1rem,4.5vw,3.5rem)] leading-[1.05] font-semibold tracking-tight text-balance"
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-on-dark)",
              }}
            >
              {t.title}
            </h1>
            <p
              className="max-w-[56ch] text-[18px] leading-[1.7]"
              style={{ color: "var(--text-on-dark-muted)" }}
            >
              {t.intro}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 lg:px-14 lg:py-20">
        <div
          className="grid grid-cols-1 border-t sm:grid-cols-2 lg:grid-cols-4"
          style={{ borderColor: "var(--border-strong)" }}
        >
          {details.map((item, i) => (
            <Reveal key={item.label} delay={i * 0.05}>
              <div
                className="border-b px-0 py-8 sm:border-r sm:px-8 sm:first:pl-0 sm:last:border-r-0 lg:border-b-0"
                style={{ borderColor: "var(--border-default)" }}
              >
                <p
                  className="mb-3 text-[13px] font-semibold uppercase"
                  style={{
                    fontFamily: "var(--font-ui)",
                    letterSpacing: "0.14em",
                    color: "var(--c-cobalt-500)",
                  }}
                >
                  {item.label}
                </p>
                {item.href ? (
                  <a
                    href={item.href}
                    className="text-[18px] leading-[1.5] font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.value}
                  </a>
                ) : (
                  <p
                    className="text-[18px] leading-[1.5] font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.value}
                  </p>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <EligibilityForm />
      <SiteFooter variant="compact" />
    </>
  );
}
