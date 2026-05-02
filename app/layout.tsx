import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "@/app/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans"
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://studentdeadlinepredictor.com"),
  title: {
    default: "Student Deadline Predictor | Prevent Missed Coursework",
    template: "%s | Student Deadline Predictor"
  },
  description:
    "Predict which students are likely to miss assignment deadlines, prioritize intervention workflows, and reduce avoidable course failures.",
  keywords: [
    "student retention",
    "deadline prediction",
    "edtech analytics",
    "learning intervention",
    "course completion"
  ],
  openGraph: {
    title: "Student Deadline Predictor",
    description:
      "Identify deadline risk early, trigger targeted interventions, and improve course completion outcomes for online programs.",
    type: "website",
    url: "https://studentdeadlinepredictor.com",
    siteName: "Student Deadline Predictor"
  },
  twitter: {
    card: "summary_large_image",
    title: "Student Deadline Predictor",
    description:
      "Predict deadline misses before they happen and intervene while students still have time to recover."
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${spaceGrotesk.variable} ${plexMono.variable} bg-[#0d1117] text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
