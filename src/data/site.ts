export const languages = {
  en: { label: "English", path: "/en/", lang: "en" },
  zh: { label: "正體中文", path: "/zh/", lang: "zh-Hant" },
  fr: { label: "Français", path: "/fr/", lang: "fr" }
} as const;

export type Locale = keyof typeof languages;

export const defaultLocale: Locale = "en";

export const SECRETARIAT_EMAIL = "secretariat@traditionalculturefoundation.org";

export const XIAOHONGSHU_URL = "https://xhslink.com/m/6W7kdRlRO6W";

export const siteSettings = {
  name: "Traditional Culture Foundation at UNESCO",
  email: SECRETARIAT_EMAIL,
  helloAssoUrl: "https://www.helloasso.com/associations/traditional-culture-foundation-at-unesco",
  xiaohongshuUrl: XIAOHONGSHU_URL,
  logo: "/assets/tcf-logo.png?v=16",
  logoMark: "/assets/tcf-logo-mark.png",
  calligraphy: "/assets/calligraphy-qixin-black.png",
  heroArabicTagline: "/assets/hero-arabic-tagline.png",
  heroArabicTaglineAlt: "أشعل الشرارة في القلب",
  defaultOgImage: "/assets/events/international-peace-conference-2025-poster.jpg"
};
