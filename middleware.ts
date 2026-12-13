import { NextResponse, type NextRequest } from "next/server";

// Picks a starting language from the visitor's country (Vercel geo-IP header), then the
// browser's Accept-Language, then English. A language the visitor picks by hand
// (stored in localStorage) always wins on the client.
const COUNTRY: Record<string, string> = {
  US: "en", GB: "en", CA: "en", AU: "en", NZ: "en", IE: "en", SG: "en", IN: "en", ZA: "en", PH: "en", NG: "en",
  ID: "id",
  CN: "zh-CN", TW: "zh-TW", HK: "zh-TW", MO: "zh-TW",
  JP: "ja", KR: "ko", VN: "vi", TH: "th", MY: "ms",
  DE: "de", AT: "de", CH: "de", LI: "de", FR: "fr", BE: "fr", LU: "fr", MC: "fr",
  ES: "es", MX: "es-419", AR: "es-419", CO: "es-419", CL: "es-419", PE: "es-419", VE: "es-419",
  IT: "it", SM: "it", PT: "pt-PT", BR: "pt-BR", NL: "nl", PL: "pl", CZ: "cs", SK: "sk", HU: "hu",
  RO: "ro", BG: "bg", GR: "el", CY: "el", SE: "sv", NO: "no", DK: "da", FI: "fi", EE: "et", LV: "lv",
  LT: "lt", SI: "sl", HR: "hr", RS: "sr", UA: "uk", RU: "ru", BY: "be", TR: "tr", IL: "he", IR: "fa",
  SA: "ar", AE: "ar", EG: "ar", QA: "ar", KW: "ar", BH: "ar", OM: "ar", JO: "ar", LB: "ar", IQ: "ar",
  MA: "ar", DZ: "ar", TN: "ar", LY: "ar", SY: "ar", YE: "ar", PK: "ur", BD: "bn",
};
const SUPPORTED = new Set([...Object.values(COUNTRY), "en", "id"]);

function fromAcceptLanguage(h: string | null): string | null {
  if (!h) return null;
  for (const part of h.split(",")) {
    const tag = part.split(";")[0].trim();
    if (!tag) continue;
    if (SUPPORTED.has(tag)) return tag;
    const base = tag.split("-")[0].toLowerCase();
    if (base === "zh") return /TW|HK|Hant/i.test(tag) ? "zh-TW" : "zh-CN";
    if (base === "pt") return /BR/i.test(tag) ? "pt-BR" : "pt-PT";
    if (SUPPORTED.has(base)) return base;
  }
  return null;
}

export function middleware(req: NextRequest) {
  const country = req.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  const lang = COUNTRY[country] ?? fromAcceptLanguage(req.headers.get("accept-language")) ?? "en";
  const res = NextResponse.next();
  if (req.cookies.get("ks-geo")?.value !== lang) {
    res.cookies.set("ks-geo", lang, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 });
  }
  return res;
}

export const config = { matcher: ["/((?!api|_next|i18n|.*\\..*).*)"] };
