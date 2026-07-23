import "./globals.css";
import RefreshRedirect from '@/components/RefreshRedirect'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL("https://nithish-s.vercel.app"),
  title: {
    default: "Nithish S — AI/ML Engineer & Full-Stack Developer",
    template: "%s | Nithish S",
  },
  description:
    "Portfolio of Nithish S, B.E Artificial Intelligence & Machine Learning student and Full-Stack Developer specializing in AI, Machine Learning, Deep Learning, Python, React, and Next.js.",
  keywords: [
    "Nithish S",
    "Nithish Sivasamy",
    "AI/ML Engineer",
    "Full-Stack Developer",
    "Machine Learning Portfolio",
    "Deep Learning",
    "Python Developer",
    "React Developer",
    "Next.js Portfolio",
  ],
  authors: [{ name: "Nithish S", url: "https://github.com/nithishsivasamy07-sudo" }],
  creator: "Nithish S",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nithish-s.vercel.app",
    title: "Nithish S — AI/ML Engineer & Full-Stack Developer",
    description:
      "B.E Artificial Intelligence & Machine Learning student building intelligent systems, deep learning models, and full-stack web applications.",
    siteName: "Nithish S Portfolio",
    images: [
      {
        url: "/assets/profile.png",
        width: 800,
        height: 800,
        alt: "Nithish S Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nithish S — AI/ML Engineer & Full-Stack Developer",
    description:
      "B.E Artificial Intelligence & Machine Learning student building intelligent systems and full-stack web applications.",
    images: ["/assets/profile.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nithish S",
  url: "https://github.com/nithishsivasamy07-sudo",
  jobTitle: "AI/ML Engineer & Full-Stack Developer",
  sameAs: [
    "https://www.linkedin.com/in/nithish-sivasamy/",
    "https://github.com/nithishsivasamy07-sudo",
  ],
  knowsAbout: [
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Python",
    "React",
    "Next.js",
    "Node.js",
    "TensorFlow",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <RefreshRedirect />
        {children}
      </body>
    </html>
  );
}

