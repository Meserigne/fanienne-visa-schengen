import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, seo } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: seo.longSejour.title },
  description: seo.longSejour.description,
  keywords: [...seo.longSejour.keywords],
  alternates: {
    canonical: `${SITE_URL}/long-sejour`,
  },
  openGraph: {
    title: seo.longSejour.title,
    description: seo.longSejour.description,
    url: `${SITE_URL}/long-sejour`,
    siteName: SITE_NAME,
    locale: "fr_SN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.longSejour.title,
    description: seo.longSejour.description,
  },
};

export default function LongSejourLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
