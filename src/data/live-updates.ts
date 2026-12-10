import type { Locale } from "./site";

export type LivePhotoDay = 1 | 2;
export type LivePhotoFilter = "all" | "day1" | "day2" | "highlights";

export type LivePhoto = {
  id: string;
  takenAt: string;
  day: LivePhotoDay;
  highlight?: boolean;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  images: {
    thumbAvif?: string;
    thumbWebp?: string;
    thumbJpg: string;
    fullWebp?: string;
    fullJpg: string;
    width: number;
    height: number;
  };
};

/**
 * Add photos here when they are uploaded. Keep list thumbnails separate from
 * full-resolution files. Newest photos should have the latest `takenAt`.
 */
export const livePhotos: LivePhoto[] = [
  {
    id: "ipc-2026-10-02-group-room-iv",
    takenAt: "2026-10-02T12:30:00+02:00",
    day: 2,
    highlight: true,
    alt: {
      zh: "世界和平論壇代表於聯合國教科文組織第四會議室講台前合影，背景為會議主視覺。",
      en: "Conference guests standing together in UNESCO Room IV in front of the International Conference on Peace screen.",
      fr: "Invités de la conférence réunis dans la Salle IV de l'UNESCO devant l'écran de la Conférence internationale pour la paix."
    },
    caption: {
      zh: "會議嘉賓於第四會議室合影",
      en: "Conference guests in Room IV",
      fr: "Invités de la conférence, Salle IV"
    },
    images: {
      thumbWebp: "/assets/live/photos/ipc-2026-10-02-group-room-iv-thumb.webp",
      thumbJpg: "/assets/live/photos/ipc-2026-10-02-group-room-iv-thumb.jpg",
      fullJpg: "/assets/live/photos/ipc-2026-10-02-group-room-iv.jpg",
      width: 1024,
      height: 683
    }
  },
  {
    id: "ipc-2026-10-01-group-unesco",
    takenAt: "2026-10-01T16:30:00+02:00",
    day: 1,
    highlight: true,
    alt: {
      zh: "世界和平論壇代表於聯合國教科文組織標誌前合影。",
      en: "Conference guests standing together in front of the UNESCO emblem.",
      fr: "Invités de la conférence réunis devant l'emblème de l'UNESCO."
    },
    caption: {
      zh: "代表於教科文組織標誌前合影",
      en: "Group photo at the UNESCO emblem",
      fr: "Photo de groupe devant l'emblème de l'UNESCO"
    },
    images: {
      thumbWebp: "/assets/live/photos/ipc-2026-10-01-group-unesco-thumb.webp",
      thumbJpg: "/assets/live/photos/ipc-2026-10-01-group-unesco-thumb.jpg",
      fullJpg: "/assets/live/photos/ipc-2026-10-01-group-unesco.jpg",
      width: 1024,
      height: 683
    }
  },
  {
    id: "ipc-2026-10-01-group-room-iv",
    takenAt: "2026-10-01T15:00:00+02:00",
    day: 1,
    alt: {
      zh: "世界和平論壇代表於第四會議室講台前合影，背景為會議主視覺與各國旗幟。",
      en: "Conference guests standing together in UNESCO Room IV, with the conference screen and national flags behind them.",
      fr: "Invités de la conférence réunis dans la Salle IV de l'UNESCO, devant l'écran de la conférence et les drapeaux."
    },
    caption: {
      zh: "會議代表於第四會議室合影",
      en: "Delegates gathered in Room IV",
      fr: "Délégués réunis dans la Salle IV"
    },
    images: {
      thumbWebp: "/assets/live/photos/ipc-2026-10-01-group-room-iv-thumb.webp",
      thumbJpg: "/assets/live/photos/ipc-2026-10-01-group-room-iv-thumb.jpg",
      fullJpg: "/assets/live/photos/ipc-2026-10-01-group-room-iv.jpg",
      width: 1024,
      height: 683
    }
  },
  {
    id: "ipc-2026-10-01-group-five",
    takenAt: "2026-10-01T14:00:00+02:00",
    day: 1,
    alt: {
      zh: "五位世界和平論壇嘉賓於第四會議室講台前合影。",
      en: "Five conference guests standing together in UNESCO Room IV in front of the conference screen.",
      fr: "Cinq invités de la conférence réunis dans la Salle IV de l'UNESCO devant l'écran de la conférence."
    },
    caption: {
      zh: "會議嘉賓合影",
      en: "Conference guests",
      fr: "Invités de la conférence"
    },
    images: {
      thumbWebp: "/assets/live/photos/ipc-2026-10-01-group-five-thumb.webp",
      thumbJpg: "/assets/live/photos/ipc-2026-10-01-group-five-thumb.jpg",
      fullJpg: "/assets/live/photos/ipc-2026-10-01-group-five.jpg",
      width: 1024,
      height: 683
    }
  }
];

export function getLivePhotos(): LivePhoto[] {
  return [...livePhotos].sort((a, b) => Date.parse(b.takenAt) - Date.parse(a.takenAt));
}

export function formatLivePhotoTime(iso: string, locale: Locale) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-Hant" : locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(date);
}
