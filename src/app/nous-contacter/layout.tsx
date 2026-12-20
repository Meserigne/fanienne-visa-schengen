import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, seo } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: seo.contact.title },
  description: seo.contact.description,
  keywords: [...seo.contact.keywords],
  alternates: {
    canonical: `${SITE_URL}/nous-contacter`,
  },
  openGraph: {
    title: seo.contact.title,
    description: seo.contact.description,
    url: `${SITE_URL}/nous-contacter`,
    siteName: SITE_NAME,
    locale: "fr_SN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.contact.title,
    description: seo.contact.description,
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
