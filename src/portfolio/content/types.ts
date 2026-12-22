/**
 * Copyright © 2026 BrainEno. 保留所有权利。
 *
 * 本文件及其包含的代码、设计和逻辑均为 BrainEno 的原创作品。
 * 未经作者明确书面授权，禁止复制、修改、分发或用于其他项目。
 *
 * 授权申请：nodeman24@outlook.com
 * 详见：LICENSE, TERMS.md
 */
export const LANGUAGES = ["zh", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export type SectionId = "intro" | "works" | "capabilities" | "method" | "contact";

export type LocalizedText = { zh: string; en: string };

export type MediaImage = {
  src: string;
  alt: LocalizedText;
};

/**
 * Video for the TV screen.
 * - `src`: the video URL (mp4 / webm)
 * - `poster`: thumbnail shown before playback (falls back to the work's `image`)
 */
export type Video = {
  src: string;
  /** Optional editorial cut for the Works TV. Detail pages use the full take. */
  previewSrc?: string;
  poster?: string;
};

export type Work = {
  /** Last significant edit to this detail page, not its creation year or the site export time. */
  updatedAt?: string;
  id: string;
  title: LocalizedText;
  /** Repository start date (or any date label) shown before the separator. */
  year: string;
  /** Stack / venue shown after the separator. */
  credit: LocalizedText;
  /** Still shown inside the television when the work is not a video. */
  image: MediaImage;
  /**
   * Optional video shown on the TV screen instead of `image`.
   * When present, the TV displays the poster (or `image` as fallback) until
   * the user clicks to play. `preload="metadata"` — never auto-plays.
   */
  video?: Video;
  /** Repository / live project link (data only — the index layout is unchanged). */
  url: string;
  /** Optional public website URL shown even when the source repository is private. */
  liveUrl?: string;
  /** Private works remain visible, but do not expose a misleading repository link. */
  isPrivate?: boolean;
  /** Long-form project description, used by detail views and backups. */
  description: LocalizedText;
  /**
   * Additional stills for the project detail view / backup bundle — the cover
   * (`image`) already opens the detail page, so do not repeat it here; the
   * renderer skips it, and the build warns (#74).
   */
  detailImages: MediaImage[];
};

/** Glass rectangle of the television, as percentages of the TV artwork. */
export type ScreenRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export type CapabilityItem = {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  deliverables?: LocalizedText[];
  fit?: LocalizedText;
  boundary?: LocalizedText;
  plateCaption?: LocalizedText;
  stack: string[];
  proofLabel: LocalizedText;
  workId?: string;
};

export type FocusItem = {
  project: string;
  note: LocalizedText;
  status: LocalizedText;
};

export type MethodSpec = {
  label: LocalizedText;
  value: LocalizedText;
};

export type MethodPrinciple = {
  index: string;
  title: LocalizedText;
  body: LocalizedText;
};

export type MethodStep = {
  index: string;
  title: LocalizedText;
  detail: LocalizedText;
  deliverable: LocalizedText;
};

export type PortfolioContent = {
  version: 2;
  identity: {
    name: string;
    /** Site / brand name, used as a suffix in the browser title. */
    siteName: LocalizedText;
    pageTitle: LocalizedText;
    description: LocalizedText;
    defaultLanguage: Language;
  };
  navigation: Record<SectionId, LocalizedText>;
  hero: {
    headlines: [LocalizedText, LocalizedText, LocalizedText];
    image: MediaImage;
  };
  intro: {
    heading: LocalizedText;
    portrait: MediaImage;
    portraitCredit: LocalizedText;
    primaryText: LocalizedText;
    gallery: MediaImage[];
    accentImages: [MediaImage, MediaImage];
    secondaryText: LocalizedText;
  };
  works: {
    heading: LocalizedText;
    period: string;
    tv: {
      src: string;
      /** Alpha-cutout TV frame shown only while a work is active on the screen. */
      alphaSrc?: string;
      width: number;
      height: number;
      screen: ScreenRect;
    };
    items: Work[];
  };
  capabilities: {
    kicker: LocalizedText;
    heading: LocalizedText;
    headingDisplay: string;
    headingAccent: string;
    lead: LocalizedText;
    items: CapabilityItem[];
    focusLabel: LocalizedText;
    focusItems: FocusItem[];
  };
  method: {
    kicker: LocalizedText;
    heading: LocalizedText;
    headingDisplay: string;
    headingAccent: string;
    lead: LocalizedText;
    specs: MethodSpec[];
    principles: MethodPrinciple[];
    stepsLabel: LocalizedText;
    steps: MethodStep[];
  };
  contact: {
    phone: string;
    email: string;
    headlines: [string, string, string];
    marquee: LocalizedText;
    availability?: LocalizedText;
    image: MediaImage;
    copyright: string;
    credit: { prefix: LocalizedText; name: string; url: string };
  };
  theme: {
    accent: string;
    stage: string;
  };
};
