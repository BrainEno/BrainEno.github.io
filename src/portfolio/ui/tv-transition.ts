/**
 * Copyright © 2026 BrainEno. 保留所有权利。
 *
 * A tiny generation gate for asynchronous animation callbacks. React effects,
 * GSAP timelines, and HTMLMediaElement.play() promises can all finish after a
 * newer channel was requested. The latest token is the sole authority allowed
 * to commit a visual or playback state.
 */
export type TransitionToken = number;

export type TransitionEpoch = Readonly<{
  /** Begin a new request and invalidate every callback from older requests. */
  next: () => TransitionToken;
  /** Invalidate all pending callbacks, normally on unmount. */
  invalidate: () => TransitionToken;
  /** True only while the token still owns the current request. */
  isCurrent: (token: TransitionToken) => boolean;
  /** The monotonically increasing generation, useful for diagnostics/tests. */
  current: () => number;
}>;

export function createTransitionEpoch(): TransitionEpoch {
  let generation = 0;
  return Object.freeze({
    next: () => {
      generation += 1;
      return generation;
    },
    invalidate: () => {
      generation += 1;
      return generation;
    },
    isCurrent: (token: TransitionToken) => token === generation,
    current: () => generation,
  });
}

/** Distinguish a real retune from a rerender carrying the same work. */
export function channelKey(workId: string | null, active: boolean): string {
  return `${active ? "on" : "off"}:${workId ?? "<none>"}`;
}

/**
 * Testable rectangle predicate used for delegated CRT glass hit-testing.
 * Right and bottom edges are exclusive, matching normal DOM hit testing: a
 * point exactly on the bezel belongs to the bezel rather than the video.
 */
export type Bounds = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

export function containsPoint(bounds: Bounds, x: number, y: number): boolean {
  return x >= bounds.left && x < bounds.right && y >= bounds.top && y < bounds.bottom;
}

/** Playback text is localized at the component edge, kept here to avoid
 *  divergent labels between the television's native control and live announcement. */
export type VideoPlaybackState = "unavailable" | "playing" | "paused" | "blocked";

/** A play promise belongs only to the latest channel *and* playback action. */
export function ownsPlaybackResult(
  channelEpoch: TransitionEpoch,
  channelToken: TransitionToken,
  playbackEpoch: TransitionEpoch,
  playbackToken: TransitionToken
): boolean {
  return channelEpoch.isCurrent(channelToken) && playbackEpoch.isCurrent(playbackToken);
}

export function videoControlCopy(
  language: "zh" | "en",
  state: VideoPlaybackState,
  title: string
): { label: string; announcement: string } {
  if (language === "zh") {
    switch (state) {
      case "playing":
        return { label: `暂停${title}视频`, announcement: `${title}，正在播放` };
      case "paused":
        return { label: `播放${title}视频`, announcement: `${title}，已暂停` };
      case "blocked":
        return { label: `播放${title}视频`, announcement: `${title} 无法自动播放，请按 Enter 或空格键播放` };
      default:
        return { label: `${title} 视频暂不可用`, announcement: `${title} 的视频无法播放，已显示静态预览` };
    }
  }
  switch (state) {
    case "playing":
      return { label: `Pause ${title} video`, announcement: `${title}, playing` };
    case "paused":
      return { label: `Play ${title} video`, announcement: `${title}, paused` };
    case "blocked":
      return { label: `Play ${title} video`, announcement: `${title} could not autoplay. Press Enter or Space to play.` };
    default:
      return { label: `${title} video unavailable`, announcement: `${title} is unavailable; showing the still preview.` };
  }
}

export type RowRect = { top: number; bottom: number };

/**
 * Resolve the work row whose vertical centre is closest to the mobile tuner
 * line. Returns `-1` when there are no rows, when `tunerY` is not finite, or
 * when the tuner sits outside the list bounds (plus `edgePad`).
 */
export function nearestRowIndex(
  tunerY: number,
  rowRects: ReadonlyArray<RowRect>,
  edgePad = 48
): number {
  if (rowRects.length === 0 || !Number.isFinite(tunerY)) return -1;
  const first = rowRects[0];
  const last = rowRects[rowRects.length - 1];
  if (tunerY < first.top - edgePad || tunerY > last.bottom + edgePad) return -1;

  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < rowRects.length; i += 1) {
    const rect = rowRects[i];
    const center = (rect.top + rect.bottom) / 2;
    const distance = Math.abs(center - tunerY);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  }
  return bestIndex;
}

/**
 * Resolve the work row occupying the largest vertical share of the TV screen
 * band (`band.top`..`band.bottom`). Ties break toward the row whose centre is
 * closest to the band's vertical centre. Returns `-1` when no row overlaps the
 * band by at least `minOverlap` pixels (or when inputs are empty / non-finite).
 */
export function dominantRowIndexForBand(
  band: RowRect,
  rowRects: ReadonlyArray<RowRect>,
  minOverlap = 1
): number {
  if (
    rowRects.length === 0 ||
    !Number.isFinite(band.top) ||
    !Number.isFinite(band.bottom) ||
    band.bottom <= band.top
  ) {
    return -1;
  }

  const bandCenter = (band.top + band.bottom) / 2;
  let bestIndex = -1;
  let bestOverlap = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < rowRects.length; i += 1) {
    const rect = rowRects[i];
    if (!Number.isFinite(rect.top) || !Number.isFinite(rect.bottom) || rect.bottom <= rect.top) {
      continue;
    }
    const overlap = Math.min(rect.bottom, band.bottom) - Math.max(rect.top, band.top);
    if (overlap < minOverlap) continue;
    const center = (rect.top + rect.bottom) / 2;
    const distance = Math.abs(center - bandCenter);
    if (
      overlap > bestOverlap + 0.5 ||
      (Math.abs(overlap - bestOverlap) <= 0.5 && distance < bestDistance)
    ) {
      bestIndex = i;
      bestOverlap = overlap;
      bestDistance = distance;
    }
  }

  return bestIndex;
}

/**
 * Smoothly fade out rows as they climb into the upper TV area on mobile and
 * disable pointer interaction before they can intercept taps on the glass.
 */
export function guideRowVisibility(
  rect: RowRect,
  guideTop: number,
  fadeBand = 56
): { opacity: number; interactive: boolean } {
  const cutoff = guideTop + 8;
  if (rect.bottom <= cutoff) return { opacity: 0, interactive: false };
  if (fadeBand <= 0 || rect.top >= guideTop + fadeBand) return { opacity: 1, interactive: true };

  const raw = (rect.bottom - cutoff) / fadeBand;
  const t = Math.max(0, Math.min(1, raw));
  const opacity = t * t * (3 - 2 * t);
  return { opacity, interactive: opacity > 0.35 };
}

export type TimerHost = {
  setTimeout: (callback: () => void, delay: number) => ReturnType<typeof setTimeout>;
  clearTimeout: (handle: ReturnType<typeof setTimeout>) => void;
};

export type MobileChannelController = Readonly<{
  update: (index: number) => void;
  lockNow: (index: number) => void;
  dispose: () => void;
  state: () => { targetIndex: number; lockedIndex: number; disposed: boolean };
}>;

const defaultTimerHost: TimerHost = {
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
};

/**
 * Two-stage mobile channel controller: `targetIndex` updates immediately so
 * the OSD and tuner rail stay locked to the finger, while `lockedIndex` only
 * commits after the scroll settles (or immediately on tap / `scrollEnd`).
 */
export function createMobileChannelController(
  callbacks: { onTarget: (index: number) => void; onLock: (index: number) => void },
  settleMs = 95,
  host: TimerHost = defaultTimerHost
): MobileChannelController {
  let targetIndex = -1;
  let lockedIndex = -1;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let disposed = false;

  const clearPending = () => {
    if (timer === null) return;
    host.clearTimeout(timer);
    timer = null;
  };

  return Object.freeze({
    update(index: number) {
      if (disposed || index === targetIndex) return;
      targetIndex = index;
      callbacks.onTarget(index);
      clearPending();
      if (index < 0) {
        if (lockedIndex !== -1) {
          lockedIndex = -1;
          callbacks.onLock(-1);
        }
        return;
      }
      timer = host.setTimeout(() => {
        timer = null;
        if (disposed || targetIndex < 0) return;
        if (lockedIndex !== targetIndex) {
          lockedIndex = targetIndex;
          callbacks.onLock(targetIndex);
        }
      }, settleMs);
    },
    lockNow(index: number) {
      if (disposed) return;
      clearPending();
      const targetChanged = targetIndex !== index;
      const lockChanged = lockedIndex !== index;
      targetIndex = index;
      lockedIndex = index;
      if (targetChanged) callbacks.onTarget(index);
      if (lockChanged) callbacks.onLock(index);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      clearPending();
    },
    state: () => ({ targetIndex, lockedIndex, disposed }),
  });
}

const decodedImageCache = new Map<string, Promise<void>>();

/**
 * Decode an image URL into the browser's cache once, bounded by `timeoutMs` so
 * a stalled network request can never deadlock a channel change.
 */
export function decodeImageWithTimeout(src: string, timeoutMs = 600): Promise<void> {
  if (!src || typeof Image === "undefined") return Promise.resolve();
  const cached = decodedImageCache.get(src);
  if (cached) return cached;

  const decodePromise = new Promise<void>((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timer);
      resolve();
    };
    const timer = globalThis.setTimeout(finish, timeoutMs);
    img.decoding = "async";
    img.addEventListener("load", () => {
      if (typeof img.decode === "function") {
        void img.decode().catch(() => undefined).finally(finish);
      } else {
        finish();
      }
    }, { once: true });
    img.addEventListener("error", finish, { once: true });
    img.src = src;
    if (img.complete && typeof img.decode === "function") {
      void img.decode().catch(() => undefined).finally(finish);
    }
  });

  decodedImageCache.set(src, decodePromise);
  return decodePromise;
}
