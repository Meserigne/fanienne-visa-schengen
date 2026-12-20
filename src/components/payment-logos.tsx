"use client";

import { useLanguage } from "@/lib/language-context";

export function PaymentLogos({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  const { lang } = useLanguage();
  const label =
    lang === "en" ? "Payment accepted" : "Paiement accepté";

  return (
    <div className="flex flex-col gap-3">
      <p
        className="text-xs uppercase"
        style={{
          fontFamily: "var(--font-ui)",
          letterSpacing: "0.16em",
          color: tone === "dark" ? "var(--c-cobalt-300)" : "var(--text-muted)",
        }}
      >
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex h-12 items-center rounded-xl bg-white px-3 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/payments/orange-money.svg"
            alt="Orange Money"
            className="h-7 w-auto"
          />
        </span>
        <span className="inline-flex h-12 items-center rounded-xl bg-white px-3 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/payments/wave.png"
            alt="Wave"
            className="h-8 w-auto"
          />
        </span>
      </div>
    </div>
  );
}
