"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLanguage } from "@/lib/language-context";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Reveal } from "@/components/reveal";
import { DestinationSelect } from "@/components/destination-select";
import { CONTACT_EMAIL } from "@/lib/formsubmit";
import { useCmsDoc } from "@/lib/cms-context";

const fieldClass =
  "h-auto rounded-xl border px-3.5 py-3.5 text-[17px] focus-visible:ring-2";

type FormDoc = {
  title: string;
  subtitle: string;
  body: string;
  body2: string;
  formTitle: string;
  points: { text: string }[];
  profile: string;
  profileOptions: { text: string }[];
  destination: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  project: string;
  projectPlaceholder: string;
  submit: string;
  sending: string;
  fineprint: string;
  sentTitle: string;
  sentBody: string;
};

export function EligibilityForm() {
  const { lang } = useLanguage();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activationNote, setActivationNote] = useState<string | null>(null);
  const raw = useCmsDoc<FormDoc>("home.form");
  const t = {
    ...raw,
    points: (raw.points || []).map((p) => p.text),
    profileOptions: (raw.profileOptions || []).map((p) => p.text),
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("sent") === "1") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSent(true);
      const url = new URL(window.location.href);
      url.searchParams.delete("sent");
      window.history.replaceState({}, "", `${url.pathname}${url.search}#eligibilite`);
    }
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || "").trim(),
      profile: String(formData.get("Profil") || "").trim(),
      destination: String(formData.get("Destination") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("Telephone") || "").trim(),
      project: String(formData.get("Projet") || "").trim(),
      lang,
    };

    setLoading(true);
    setError(null);
    setActivationNote(null);

    try {
      const response = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
        needsActivation?: boolean;
        emailDelivered?: boolean;
      };

      if (!response.ok || !result.ok) {
        setError(
          result.error ||
            (lang === "en"
              ? "Unable to send the request right now. Please try again shortly."
              : "Impossible d'envoyer la demande pour le moment. Réessayez dans quelques instants."),
        );
        return;
      }

      // Browser-side FormSubmit often works when the server path is blocked by Cloudflare.
      if (!result.emailDelivered) {
        void fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: payload.name,
            email: payload.email,
            phone: payload.phone || "Non renseigné",
            profile: payload.profile,
            destination: payload.destination,
            project: payload.project || "Non renseigné",
            _subject: `[Tukki] Nouvelle demande d'éligibilité - ${payload.name}`,
            _template: "table",
            _captcha: "false",
            _replyto: payload.email,
          }),
        }).catch(() => {});
      }

      if (result.needsActivation || result.message) {
        setActivationNote(
          result.message ||
            (lang === "en"
              ? `Request saved. Please activate FormSubmit via the email sent to ${CONTACT_EMAIL}.`
              : `Demande enregistrée. Activez FormSubmit via le lien reçu sur ${CONTACT_EMAIL}.`),
        );
      }

      setSent(true);
      form.reset();
    } catch {
      setError(
        lang === "en"
          ? "Network error. Please check your connection and try again."
          : "Erreur réseau. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="eligibilite"
      className="relative overflow-hidden px-6 py-20 sm:px-10 lg:px-14 lg:py-28"
      style={{ background: "var(--surface-inverse)" }}
    >
      <div
        className="pointer-events-none absolute -left-24 top-20 h-80 w-80 rounded-full opacity-30 blur-3xl"
        style={{ background: "rgba(232, 78, 27, 0.45)" }}
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-10 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{ background: "rgba(152, 225, 248, 0.35)" }}
      />

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p
            className="mb-4 text-[13px] font-semibold uppercase"
            style={{
              fontFamily: "var(--font-ui)",
              letterSpacing: "0.18em",
              color: "var(--c-cobalt-300)",
            }}
          >
            {t.subtitle}
          </p>
          <h2
            className="mb-5 max-w-[18ch] text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.08] font-semibold tracking-tight"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-on-dark)",
            }}
          >
            {t.title}
          </h2>
          <p
            className="mb-4 max-w-[46ch] text-[17px] leading-[1.7]"
            style={{ color: "var(--text-on-dark-muted)" }}
          >
            {t.body}
          </p>
          <p
            className="mb-8 max-w-[46ch] text-[16px] leading-[1.7]"
            style={{ color: "var(--text-on-dark-muted)" }}
          >
            {t.body2}
          </p>
          <div className="flex flex-col gap-3.5 text-[15px]" style={{ color: "var(--text-on-dark-muted)" }}>
            {t.points.map((point) => (
              <div key={point} className="flex items-baseline gap-3">
                <span style={{ color: "var(--c-cobalt-300)" }}>✓</span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            className="rounded-2xl p-7 sm:p-10"
            style={{
              background: "var(--surface-card)",
              boxShadow: "var(--shadow-lg)",
              border: "1px solid var(--border-default)",
            }}
          >
            {!sent ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
                <p
                  className="mb-1 text-[15px] font-semibold"
                  style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
                >
                  {t.formTitle}
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="profile"
                      className="text-[15px] font-medium"
                      style={{
                        fontFamily: "var(--font-ui)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t.profile}
                    </Label>
                    <select
                      id="profile"
                      name="Profil"
                      required
                      className={fieldClass}
                      style={{
                        borderColor: "var(--border-strong)",
                        color: "var(--text-primary)",
                        background: "var(--c-white)",
                      }}
                    >
                      {t.profileOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="destination"
                      className="text-[15px] font-medium"
                      style={{
                        fontFamily: "var(--font-ui)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t.destination}
                    </Label>
                    <DestinationSelect
                      id="destination"
                      name="Destination"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="name"
                    className="text-[15px] font-medium"
                    style={{ fontFamily: "var(--font-ui)", color: "var(--text-secondary)" }}
                  >
                    {t.name}
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder={t.namePlaceholder}
                    required
                    className={fieldClass}
                    style={{ borderColor: "var(--border-strong)", color: "var(--text-primary)" }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="email"
                      className="text-[15px] font-medium"
                      style={{
                        fontFamily: "var(--font-ui)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t.email}
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder={t.emailPlaceholder}
                      required
                      className={fieldClass}
                      style={{
                        borderColor: "var(--border-strong)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="phone"
                      className="text-[15px] font-medium"
                      style={{
                        fontFamily: "var(--font-ui)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t.phone}
                    </Label>
                    <Input
                      id="phone"
                      name="Telephone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder={t.phonePlaceholder}
                      className={fieldClass}
                      style={{
                        borderColor: "var(--border-strong)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="project"
                    className="text-[15px] font-medium"
                    style={{ fontFamily: "var(--font-ui)", color: "var(--text-secondary)" }}
                  >
                    {t.project}
                  </Label>
                  <Textarea
                    id="project"
                    name="Projet"
                    rows={3}
                    placeholder={t.projectPlaceholder}
                    className={fieldClass}
                    style={{
                      borderColor: "var(--border-strong)",
                      color: "var(--text-primary)",
                      resize: "vertical",
                    }}
                  />
                </div>

                {error ? (
                  <p
                    className="rounded-xl px-4 py-3 text-[14px]"
                    style={{
                      background: "var(--status-danger-bg, #fee2e2)",
                      color: "var(--status-danger, #b91c1c)",
                    }}
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer rounded-full py-4 text-[17px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                  style={{
                    fontFamily: "var(--font-ui)",
                    background: "var(--brand)",
                    color: "var(--text-on-dark)",
                    boxShadow: "0 12px 28px -12px rgba(232, 78, 27, 0.55)",
                  }}
                >
                  {loading ? t.sending : t.submit}
                </button>
                <p
                  className="text-center text-xs"
                  style={{ fontFamily: "var(--font-ui)", color: "var(--text-muted)" }}
                >
                  {t.fineprint}
                </p>
              </form>
            ) : (
              <div className="px-3 py-10 text-center">
                <div
                  className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full text-xl font-semibold"
                  style={{ background: "var(--status-success-bg)", color: "var(--status-success)" }}
                >
                  ✓
                </div>
                <h3
                  className="mb-3 text-[28px] font-semibold"
                  style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
                >
                  {t.sentTitle}
                </h3>
                <p style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t.sentBody}</p>
                {activationNote ? (
                  <p
                    className="mt-5 rounded-xl px-4 py-3 text-[14px]"
                    style={{
                      background: "var(--status-warning-bg, #fff7ed)",
                      color: "var(--status-warning, #9a3412)",
                    }}
                  >
                    {activationNote}
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
