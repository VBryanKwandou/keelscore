import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header, Footer } from "@/components/Header";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono", display: "swap" });

const SITE = "https://keelscore.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Keelscore: health and safety rating for Solana tokens",
  description:
    "Paste a Solana token. Three agents gather CoinGecko and Solana onchain data, code scores ten checks with fixed rules, and you can pin the report hash to Solana devnet.",
  openGraph: {
    title: "Keelscore: check the keel before you hold the coin",
    description: "Ten fixed checks on any Solana token, evidence behind every number, and a hash on Solana devnet. Data by CoinGecko.",
    url: SITE,
    siteName: "Keelscore",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1019" },
  ],
};

// Runs before paint: applies stored or system theme and the stored language so there is no flash.
const bootScript = `(function(){try{var s=localStorage.getItem("ks-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");var l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("ks-lang")||(document.cookie.match(/(?:^|; )ks-geo=([^;]+)/)||[])[1];if(l){l=decodeURIComponent(l);document.documentElement.lang=l;if(l!=="en"&&l!=="id"&&/^[a-zA-Z-]{2,12}$/.test(l))window.__ksDict={lang:l,p:fetch("/i18n/"+l+".json").then(function(r){return r.ok?r.json():null})};}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable} ${jbmono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
