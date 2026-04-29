import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import React from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ── SEO Metadata ────────────────────────────────────────────────────
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://likou-yani.vercel.app";

export const metadata: Metadata = {
  // Core
  title: {
    default: "Likou Yani (Anis) — Full-Stack Developer & Creative Portfolio",
    template: "%s | Likou Yani",
  },
  description:
    "Portfolio of Likou Yani (Anis) — Full-stack developer specializing in React, Next.js, Node.js, PHP & Laravel. Explore projects, experience, and get in touch for freelance work.",
  keywords: [
    "Likou Yani",
    "Yani Likou",
    "Likou Anis",
    "Yani Anis",
    "Anis Likou",
    "YaniAnis",
    "full-stack developer",
    "web developer",
    "React developer",
    "Next.js developer",
    "portfolio",
    "freelance developer",
    "UI/UX designer",
    "Node.js",
    "PHP",
    "Laravel",
    "creative developer",
  ],
  authors: [{ name: "Likou Yani (Anis)", url: siteUrl }],
  creator: "Likou Yani",
  publisher: "Likou Yani",

  // Canonical URL
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },

  // Open Graph (Facebook, LinkedIn, etc.)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Likou Yani — Portfolio",
    title: "Likou Yani (Anis) — Full-Stack Developer & Creative Portfolio",
    description:
      "Full-stack developer specializing in React, Next.js, Node.js, PHP & Laravel. Check out my projects and let's work together.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Likou Yani — Full-Stack Developer Portfolio",
      },
    ],
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "Likou Yani (Anis) — Full-Stack Developer",
    description:
      "Full-stack developer specializing in React, Next.js, Node.js, PHP & Laravel. Explore my portfolio.",
    images: ["/og-image.png"],
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Verification (add your codes when available)
  // verification: {
  //   google: "your-google-verification-code",
  //   yandex: "your-yandex-verification-code",
  // },
};

// ── JSON-LD Structured Data ─────────────────────────────────────────
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Likou Yani",
  alternateName: ["Yani Anis", "Likou Anis", "Anis Likou", "Yani Likou"],
  url: siteUrl,
  image: `${siteUrl}/og-image.png`,
  jobTitle: "Full-Stack Developer",
  description:
    "Full-stack developer specializing in React, Next.js, Node.js, PHP & Laravel.",
  sameAs: [
    "https://github.com/YaniAnis",
    "https://www.linkedin.com/in/yani-likou-28920929a/",
    "https://www.instagram.com/yanilikou/",
  ],
  knowsAbout: [
    "React",
    "Next.js",
    "Node.js",
    "PHP",
    "Laravel",
    "TypeScript",
    "JavaScript",
    "UI/UX Design",
    "Full-Stack Development",
    "Web Development",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Likou Yani — Portfolio",
  url: siteUrl,
  description:
    "Portfolio of Likou Yani (Anis) — Full-stack developer & creative designer.",
  author: {
    "@type": "Person",
    name: "Likou Yani",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Sidebar is rendered in page.tsx for responsive control */}
        {children}
      </body>
    </html>
  );
}
