import { SECRETARIAT_EMAIL, type Locale } from "./site";

export type AccessibilityStatement = {
  kicker: string;
  title: string;
  updatedLabel: string;
  updated: string;
  intro: string[];
  statusTitle: string;
  status: string;
  statusNote: string;
  contactTitle: string;
  contact: string;
  recourseTitle: string;
  recourse: string[];
  recourseUrl: string;
  recourseUrlLabel: string;
  scopeTitle: string;
  scope: string;
  techTitle: string;
  tech: string[];
  limitsTitle: string;
  limits: string[];
};

export const accessibilityStatement: Record<Locale, AccessibilityStatement> = {
  zh: {
    kicker: "無障礙",
    title: "無障礙聲明",
    updatedLabel: "最近更新",
    updated: "2026年12月2日",
    intro: [
      "傳統文化基金會致力於讓所有人都能使用本網站，包括使用鍵盤、螢幕閱讀器、放大顯示或減少動態效果的訪客。",
      "本站以 WCAG 2.2 AA 與法國 RGAA 4.1 為目標，並在現有三語頁面上持續改進，不另設簡化版網站。"
    ],
    statusTitle: "符合情形",
    status: "部分符合 WCAG 2.2 AA 與 RGAA 4.1。",
    statusNote:
      "網站已具備語系標記、跳到主要內容、鍵盤焦點、表單標籤與對比調整。完整第三方稽核尚未完成，部分嵌入內容仍可能有限制。",
    contactTitle: "回報無障礙問題",
    contact: `若您在使用本網站時遇到困難，請來信 ${SECRETARIAT_EMAIL}，我們會協助提供內容或改進頁面。`,
    recourseTitle: "申訴途徑",
    recourse: ["若未獲得滿意回覆，您可向法國權利捍衛官（Défenseur des droits）提出申訴。"],
    recourseUrl: "https://www.defenseurdesdroits.fr/",
    recourseUrlLabel: "Défenseur des droits",
    scopeTitle: "適用範圍",
    scope: "本聲明適用 traditionalculturefoundation.org 的英語、法語與正體中文頁面。",
    techTitle: "使用的技術",
    tech: ["HTML", "CSS", "JavaScript", "Astro"],
    limitsTitle: "已知限制",
    limits: [
      "捐款流程由 HelloAsso 提供，其無障礙程度由該服務負責。",
      "論壇直播嵌入 UNESCO 播放器，其控制項不由本站提供。",
      "部分 PDF 議程與出版物可能尚未完全符合無障礙文件規範；如需替代格式，請來信索取。"
    ]
  },
  en: {
    kicker: "Accessibility",
    title: "Accessibility Statement",
    updatedLabel: "Last updated",
    updated: "2 December 2026",
    intro: [
      "Traditional Culture Foundation is committed to making this website usable by everyone, including visitors who use a keyboard, a screen reader, enlarged text, or reduced motion.",
      "The site aims to meet WCAG 2.2 Level AA and the French RGAA 4.1 criteria on the existing English, French, and Chinese pages, rather than through a separate simplified site."
    ],
    statusTitle: "Conformance status",
    status: "Partially conformant with WCAG 2.2 AA and RGAA 4.1.",
    statusNote:
      "The site now includes language markup, a skip link, keyboard focus, form labels, and stronger colour contrast. A full third-party audit has not yet been completed, and some embedded content may still present barriers.",
    contactTitle: "Report an accessibility issue",
    contact: `If you have trouble using this website, email ${SECRETARIAT_EMAIL}. We will help you access the content or improve the page.`,
    recourseTitle: "Recourse",
    recourse: [
      "If you do not receive a satisfactory response, you may contact the French Defender of Rights (Défenseur des droits)."
    ],
    recourseUrl: "https://www.defenseurdesdroits.fr/",
    recourseUrlLabel: "Défenseur des droits",
    scopeTitle: "Scope",
    scope: "This statement covers the English, French, and Traditional Chinese pages on traditionalculturefoundation.org.",
    techTitle: "Technologies used",
    tech: ["HTML", "CSS", "JavaScript", "Astro"],
    limitsTitle: "Known limitations",
    limits: [
      "Donations are processed by HelloAsso; accessibility of that checkout is the responsibility of that service.",
      "The forum livestream embeds the UNESCO player, whose controls are not provided by this site.",
      "Some PDF programmes and publications may not yet be fully accessible documents. Please email us if you need an alternative format."
    ]
  },
  fr: {
    kicker: "Accessibilité",
    title: "Déclaration d’accessibilité",
    updatedLabel: "Dernière mise à jour",
    updated: "2 décembre 2026",
    intro: [
      "La Traditional Culture Foundation s’engage à rendre ce site utilisable par toutes et tous, y compris les personnes qui naviguent au clavier, avec un lecteur d’écran, un affichage agrandi ou une réduction des animations.",
      "Le site vise la conformité WCAG 2.2 niveau AA et RGAA 4.1 sur les pages existantes en anglais, français et chinois, sans version simplifiée séparée."
    ],
    statusTitle: "État de conformité",
    status: "Partiellement conforme aux WCAG 2.2 AA et au RGAA 4.1.",
    statusNote:
      "Le site comporte désormais le balisage de langue, un lien d’évitement, la navigation au clavier, des libellés de formulaire et un contraste renforcé. Un audit tiers complet n’a pas encore été réalisé, et certains contenus embarqués peuvent encore présenter des obstacles.",
    contactTitle: "Signaler un problème d’accessibilité",
    contact: `Si vous rencontrez une difficulté, écrivez à ${SECRETARIAT_EMAIL}. Nous vous aiderons à accéder au contenu ou à améliorer la page.`,
    recourseTitle: "Voies de recours",
    recourse: ["Si vous n’obtenez pas de réponse satisfaisante, vous pouvez saisir le Défenseur des droits."],
    recourseUrl: "https://www.defenseurdesdroits.fr/",
    recourseUrlLabel: "Défenseur des droits",
    scopeTitle: "Périmètre",
    scope: "Cette déclaration couvre les pages en anglais, français et chinois traditionnel de traditionalculturefoundation.org.",
    techTitle: "Technologies utilisées",
    tech: ["HTML", "CSS", "JavaScript", "Astro"],
    limitsTitle: "Limitations connues",
    limits: [
      "Les dons sont traités par HelloAsso ; l’accessibilité de ce parcours relève de ce service.",
      "La retransmission du forum intègre le lecteur de l’UNESCO, dont les commandes ne sont pas fournies par ce site.",
      "Certains programmes et publications en PDF peuvent ne pas encore être des documents pleinement accessibles. Écrivez-nous pour obtenir un format alternatif."
    ]
  }
};
