/**
 * Copyright © 2026 BrainEno. 保留所有权利。
 *
 * 本文件及其包含的代码、设计和逻辑均为 BrainEno 的原创作品。
 * 未经作者明确书面授权，禁止复制、修改、分发或用于其他项目。
 *
 * 授权申请：nodeman24@outlook.com
 * 详见：LICENSE, TERMS.md
 */
"use client";

import { gsap } from "gsap";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Language, LocalizedText } from "../content/types";
import { motionPolicy } from "../scroll/motion-policy";
import { asset } from "../seo/asset";
import { Img, srcSetFor } from "./Img";
import {
  channelKey,
  createTransitionEpoch,
  decodeImageWithTimeout,
  ownsPlaybackResult,
  videoControlCopy,
  type VideoPlaybackState,
} from "./tv-transition";

function smallCandidateFor(src: string): string {
  const srcSet = srcSetFor(src);
  if (!srcSet) return asset(src);
  const first = srcSet.split(",")[0]?.trim().split(/\s+/)[0];
  return first || asset(src);
}

export type TvWork = {
  id: string;
  src: string;
  alt: LocalizedText;
  /** Present when the work has a video — the TV plays it instead of showing a still. */
  videoSrc?: string;
  /** Poster shown before playback; falls back to `src` when omitted. */
  videoPoster?: string;
};

function targetPosterUrl(src: string): string {
  if (typeof window !== "undefined" && window.innerWidth <= 767) {
    return smallCandidateFor(src);
  }
  return asset(src);
}

type Props = {
  /** The work the page wants on screen; `null` returns to the untouched `tv.webp`. */
  active: TvWork | null;
  /** Photoshop alpha-cutout frame (`tv-alpha.webp`) layered above `.tv-screen`. */
  alphaSrc: string;
  frameWidth: number;
  frameHeight: number;
  /** Alt text for the current language. */
  label: (text: LocalizedText) => string;
  /** Language used for the TV's playback control and live status. */
  language: Language;
  /** Theater presentation mode: stills drift slowly while enlarged.
   *  Video works autoplay whenever they are the active channel; this flag
   *  only delays theater playback until the opening move has settled. */
  autoplay?: boolean;
  /** True while a touch scroll is moving between channels before locking. */
  tuning?: boolean;
  /** Poster sources warmed in the background when `#works` approaches. */
  preloadSrcs?: string[];
};

const RESTING_FILTER = "saturate(1.06) contrast(1.04) brightness(0.93)";

/**
 * Active CRT channel rig for the television in the works section.
 *
 * When `active` is `null` (no work hovered, or after scrolling past the works
 * list), the entire rig stays at `opacity: 0` so the base `tv.webp` photograph
 * shows completely untouched — zero screen sticker, zero lighting seam.
 *
 * Selecting/hovering a work brings up the rig:
 *  - `.tv-screen` sits *underneath* `tv-alpha.webp` (bleeding slightly under the
 *    opaque recessed bezel so no gap can ever appear) and runs the CRT channel
 *    change: vertical-hold collapse → analogue snow → re-lock.
 *  - `.tv-frame-alpha` (`tv-alpha.webp`) sits *above* `.tv-screen`, masking the
 *    picture through the exact Photoshop alpha cutout of the curved glass tube.
 *  - `.tv-ambient` casts a subtle, color-adaptive glow from the active project
 *    onto the inner bezel bevels and the dark night asphalt in front of the set.
 */
export default function TvShowreel({
  active,
  alphaSrc,
  frameWidth,
  frameHeight,
  label,
  language,
  autoplay = false,
  tuning = false,
  preloadSrcs,
}: Props) {
  const rigRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const staticRef = useRef<HTMLDivElement>(null);
  const rollRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  /** What is actually painted inside the tube right now — swapped mid-snow. */
  const [shown, setShown] = useState<TvWork | null>(active);
  const activeRef = useRef<TvWork | null>(active);
  const shownRef = useRef<TvWork | null>(active);
  const rigActiveRef = useRef<boolean>(Boolean(active));
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const preloadedRef = useRef(false);
  const preloadKey = preloadSrcs?.join("|") ?? "";
  const transitionEpochRef = useRef(createTransitionEpoch());
  const playbackEpochRef = useRef(createTransitionEpoch());
  const pendingChannelRef = useRef(channelKey(active?.id ?? null, Boolean(active)));
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayFailed, setAutoplayFailed] = useState(false);
  /**
   * True only while the viewer has asked for a pause. Browser- or
   * system-initiated pauses never set it, so opening or closing the
   * theater cannot silently resume a clip the viewer stopped.
   */
  const userPausedRef = useRef(false);
  /** Clips that failed to load fall back to the project still. */
  const [broken, setBroken] = useState<Record<string, true>>({});

  useLayoutEffect(() => {
    activeRef.current = active;
  }, [active]);

  /** One 160 px tile of analogue snow, generated once and stepped by GSAP. */
  useEffect(() => {
    const tile = document.createElement("canvas");
    tile.width = 160;
    tile.height = 160;
    const ctx = tile.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(tile.width, tile.height);
    for (let i = 0; i < image.data.length; i += 4) {
      const value = Math.random() < 0.88 ? 36 + Math.random() * 124 : 200 + Math.random() * 55;
      image.data[i] = value;
      image.data[i + 1] = value * 1.01;
      image.data[i + 2] = value * 0.99;
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    if (staticRef.current) staticRef.current.style.backgroundImage = `url(${tile.toDataURL("image/png")})`;
  }, []);

  /** Preload and decode compact 480w posters as `#works` enters range. */
  useEffect(() => {
    if (!preloadKey || preloadedRef.current) return;
    const anchor = rigRef.current?.closest("#works") ?? rigRef.current;
    if (!anchor) return;
    const sources = preloadKey.split("|").filter(Boolean);
    const warm = () => {
      if (preloadedRef.current) return;
      preloadedRef.current = true;
      sources.forEach((src) => {
        void decodeImageWithTimeout(smallCandidateFor(src), 1200);
      });
    };
    if (typeof window.IntersectionObserver !== "function") {
      warm();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          warm();
          observer.disconnect();
        }
      },
      { rootMargin: "120% 0px" }
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [preloadKey]);

  useEffect(() => {
    const nextId = active?.id ?? null;
    const nextKey = channelKey(nextId, Boolean(active));
    // Compare with the requested channel, not only the last painted channel.
    // During A → B → A, `shownRef` is still A while B is in flight; an early
    // return here would leave B's delayed commit alive and paint the wrong work.
    if (nextKey === pendingChannelRef.current) return;
    pendingChannelRef.current = nextKey;
    playbackEpochRef.current.invalidate();
    const token = transitionEpochRef.current.next();
    const currentId = shownRef.current?.id ?? null;

    const rig = rigRef.current;
    const ambient = ambientRef.current;
    const picture = pictureRef.current;
    const staticLayer = staticRef.current;
    const roll = rollRef.current;
    const line = lineRef.current;
    const policy = motionPolicy(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
      userPausedRef.current = false;
      setIsPlaying(false);
      setAutoplayFailed(false);
    }

    const commit = (work: TvWork | null) => {
      if (!transitionEpochRef.current.isCurrent(token)) return;
      shownRef.current = work;
      setShown(work);
    };

    timeline.current?.kill();

    const posterToDecode = active ? (active.videoPoster ?? active.src) : "";
    let decodeDone = !posterToDecode;
    let waitingForDecode = false;

    if (!policy.channelEffects || !rig || !ambient || !picture || !staticLayer || !roll || !line) {
      rigActiveRef.current = Boolean(active);
      commit(active);
      if (rig) gsap.set(rig, { opacity: active ? 1 : 0 });
      if (ambient) gsap.set(ambient, { opacity: active ? 1 : 0 });
      if (picture) gsap.set(picture, { opacity: active ? 1 : 0, scaleY: 1, filter: RESTING_FILTER });
      if (staticLayer && roll && line) gsap.set([staticLayer, roll, line], { opacity: 0 });
      return;
    }

    const wasActive = rigActiveRef.current && (Number(gsap.getProperty(rig, "opacity")) > 0.15 || Boolean(currentId));
    rigActiveRef.current = Boolean(active);

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    timeline.current = tl;
    const commitOrPause = () => {
      if (!transitionEpochRef.current.isCurrent(token)) return;
      if (decodeDone) {
        commit(active);
        return;
      }
      waitingForDecode = true;
      tl.pause();
    };
    if (posterToDecode) {
      void decodeImageWithTimeout(targetPosterUrl(posterToDecode), 600).then(() => {
        decodeDone = true;
        if (!transitionEpochRef.current.isCurrent(token)) return;
        if (waitingForDecode) {
          waitingForDecode = false;
          commit(active);
          tl.play();
        }
      });
    }
    if (process.env.NODE_ENV !== "production") {
      const w = window as unknown as Record<string, unknown>;
      w.__tvTl = tl;
      const rate = w.__tvRate as number | undefined;
      if (rate) tl.timeScale(rate);
    }

    // 1 — Returning to the untouched `tv.webp` (unhovering or scrolling past the last work).
    if (!active) {
      tl.to(picture, { scaleY: 0.03, transformOrigin: "50% 50%", duration: 0.1, ease: "power2.in" }, 0)
        .to(picture, { filter: "brightness(2.5) saturate(0) contrast(1.3)", duration: 0.09 }, 0)
        .to(picture, { opacity: 0, duration: 0.05, ease: "none" }, 0.07)
        .to(staticLayer, { opacity: 0.85, duration: 0.05, ease: "none" }, 0.02)
        .fromTo(
          staticLayer,
          { backgroundPosition: "0px 0px" },
          { backgroundPosition: "240px 120px", duration: 0.22, ease: "steps(5)" },
          0.02
        )
        .to(line, { opacity: 0.78, duration: 0.04, ease: "none" }, 0.04)
        .to(ambient, { opacity: 0, duration: 0.22, ease: "power2.out" }, 0)
        .to([staticLayer, line, roll], { opacity: 0, duration: 0.16, ease: "power1.out" }, 0.1)
        .to(rig, { opacity: 0, duration: 0.18, ease: "power2.inOut" }, 0.08)
        .call(() => commit(null));
      return;
    }

    // 2 — First hover from idle `tv.webp`: snow bursts inside the alpha-cutout
    //     glass, then locks onto the project picture while ambient light blooms.
    if (!wasActive) {
      gsap.set(rig, { opacity: 1 });
      gsap.set(picture, {
        opacity: 0,
        scaleY: 0.03,
        transformOrigin: "50% 50%",
        filter: "brightness(2.6) saturate(0) contrast(1.3)",
      });
      tl.to(staticLayer, { opacity: 1, duration: 0.06, ease: "none" }, 0)
        .fromTo(
          staticLayer,
          { backgroundPosition: "0px 0px" },
          { backgroundPosition: "420px 210px", duration: 0.36, ease: "steps(8)" },
          0
        )
        .fromTo(line, { opacity: 0, scaleX: 0.96 }, { opacity: 0.88, scaleX: 1, duration: 0.05, ease: "none" }, 0)
        .fromTo(roll, { opacity: 0, yPercent: -130 }, { opacity: 0.55, yPercent: 130, duration: 0.32, ease: "power1.in" }, 0)
        .call(commitOrPause, undefined, 0.09)
        .to(picture, { opacity: 1, duration: 0.08, ease: "none" }, 0.11)
        .to(picture, { scaleY: 1, duration: 0.25, ease: "power3.out" }, 0.11)
        .to(picture, { filter: RESTING_FILTER, duration: 0.28 }, 0.13)
        .to(ambient, { opacity: 1, duration: 0.36, ease: "power2.out" }, 0.1)
        .to(line, { opacity: 0, duration: 0.14 }, 0.14)
        .to(staticLayer, { opacity: 0, duration: 0.2, ease: "power1.out" }, 0.18)
        .to(roll, { opacity: 0, duration: 0.18 }, 0.18);
      return;
    }

    // 3 — Switching between two works: classic CRT channel change.
    gsap.set(rig, { opacity: 1 });
    tl.to(picture, { scaleY: 0.02, transformOrigin: "50% 50%", duration: 0.11, ease: "power2.in" }, 0)
      .to(picture, { filter: "brightness(3.2) saturate(0) contrast(1.4)", duration: 0.11 }, 0)
      .to(picture, { opacity: 0, duration: 0.04, ease: "none" }, 0.09)
      .to(ambient, { opacity: 0.42, duration: 0.12, ease: "power1.in" }, 0)
      .fromTo(line, { opacity: 0, scaleX: 0.98 }, { opacity: 0.9, scaleX: 1, duration: 0.03, ease: "none" }, 0.06)
      .to(line, { opacity: 0, duration: 0.14, ease: "power1.in" }, 0.2)
      .to(staticLayer, { opacity: 1, duration: 0.04, ease: "none" }, 0.1)
      .to(roll, { opacity: 0.6, duration: 0.05 }, 0.1)
      .fromTo(
        staticLayer,
        { backgroundPosition: "0px 0px" },
        { backgroundPosition: "480px 240px", duration: 0.42, ease: "steps(9)" },
        0.1
      )
      .fromTo(roll, { yPercent: -140 }, { yPercent: 140, duration: 0.36, ease: "power1.in" }, 0.1)
      .call(commitOrPause, undefined, 0.2)
      .to(picture, { scaleY: 1, duration: 0.24, ease: "power3.out" }, 0.26)
      .to(picture, { opacity: 1, duration: 0.1, ease: "none" }, 0.26)
      .to(picture, { filter: RESTING_FILTER, duration: 0.28 }, 0.28)
      .to(ambient, { opacity: 1, duration: 0.32, ease: "power2.out" }, 0.26)
      .to(staticLayer, { opacity: 0, duration: 0.16, ease: "power1.out" }, 0.4)
      .to(roll, { opacity: 0, duration: 0.16 }, 0.4);
  }, [active]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settleToCurrentChannel = () => {
      if (!preference.matches) return;
      const work = activeRef.current;
      const key = channelKey(work?.id ?? null, Boolean(work));
      transitionEpochRef.current.next();
      playbackEpochRef.current.invalidate();
      pendingChannelRef.current = key;
      timeline.current?.kill();

      const video = videoRef.current;
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
      userPausedRef.current = false;
      setIsPlaying(false);
      setAutoplayFailed(false);
      shownRef.current = work;
      setShown(work);
      rigActiveRef.current = Boolean(work);

      if (rigRef.current) gsap.set(rigRef.current, { opacity: work ? 1 : 0 });
      if (ambientRef.current) gsap.set(ambientRef.current, { opacity: work ? 1 : 0 });
      if (pictureRef.current) gsap.set(pictureRef.current, { opacity: work ? 1 : 0, scaleY: 1, filter: RESTING_FILTER });
      if (staticRef.current) gsap.set(staticRef.current, { opacity: 0 });
      if (rollRef.current) gsap.set(rollRef.current, { opacity: 0 });
      if (lineRef.current) gsap.set(lineRef.current, { opacity: 0 });
    };
    preference.addEventListener("change", settleToCurrentChannel);
    return () => preference.removeEventListener("change", settleToCurrentChannel);
  }, [active?.id, active?.src, active?.videoSrc, active?.videoPoster]);

  useEffect(
    () => () => {
      transitionEpochRef.current.invalidate();
      playbackEpochRef.current.invalidate();
      timeline.current?.kill();
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
    },
    []
  );

  const toggleVideoPlayback = useCallback(() => {
    const video = videoRef.current;
    const work = activeRef.current;
    if (!video || !video.src || !work?.videoSrc || shownRef.current?.id !== work.id) return;

    if (video.paused) {
      userPausedRef.current = false;
      const channelToken = transitionEpochRef.current.current();
      const playbackToken = playbackEpochRef.current.next();

      void video
        .play()
        .then(() => {
          // A play() promise can settle after a rapid retune or a later pause.
          // Both the channel and the latest user playback action must agree.
          if (!ownsPlaybackResult(transitionEpochRef.current, channelToken, playbackEpochRef.current, playbackToken)) return;
          setIsPlaying(true);
          setAutoplayFailed(false);
        })
        .catch(() => {
          if (!ownsPlaybackResult(transitionEpochRef.current, channelToken, playbackEpochRef.current, playbackToken)) return;
          setIsPlaying(false);
          setAutoplayFailed(true);
        });
    } else {
      playbackEpochRef.current.next();
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => {
      if (shownRef.current?.id !== active?.id || video.paused) return;
      setIsPlaying(true);
      setAutoplayFailed(false);
    };
    const onPause = () => {
      if (shownRef.current?.id !== active?.id || !video.paused) return;
      setIsPlaying(false);
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("playing", onPlay);
    video.addEventListener("pause", onPause);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("playing", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [active?.id, shown?.id, shown?.videoSrc]);

  const isVideoWork = Boolean(shown?.videoSrc) && !(shown?.videoSrc && broken[shown.videoSrc]);
  const posterSrc = shown?.videoPoster ?? shown?.src;

  const activeId = active?.id ?? null;
  const activeHasVideo = Boolean(active?.videoSrc);
  const activeVideoBroken = active?.videoSrc ? Boolean(broken[active.videoSrc]) : false;
  const videoReady = Boolean(activeHasVideo && activeId && shown?.id === activeId && isVideoWork && !activeVideoBroken);
  const playbackState: VideoPlaybackState = !activeHasVideo || activeVideoBroken
    ? "unavailable"
    : !videoReady
      ? "paused"
      : autoplayFailed
        ? "blocked"
        : isPlaying ? "playing" : "paused";
  const playbackCopy = videoControlCopy(
    language,
    playbackState,
    active ? label(active.alt) : language === "zh" ? "当前作品" : "Current project"
  );
  const playbackAnnouncement = activeHasVideo && (videoReady || activeVideoBroken)
    ? playbackCopy.announcement
    : "";

  /*
   * Direct playback for the active video channel.
   *
   * The index previews right after the channel locks; theater waits for its
   * longer opening move. The shown id must match the active id so a video from
   * the previous channel never starts during the snow transition. On mobile
   * browsers, muted + inline attributes are synced directly onto the DOM node
   * and playback retries cleanly once media frames arrive (`canplay`) or on
   * the next touch gesture if autoplay was initially blocked.
   */
  useEffect(() => {
    const video = videoRef.current;
    const policy = motionPolicy(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!video || !isVideoWork || !policy.autoplayPreview) return;
    if (!activeId || shown?.id !== activeId) {
      video.pause();
      return;
    }

    // The viewer stopped this channel: respect it until a new channel starts.
    if (userPausedRef.current) return;

    // Mobile Safari / WebViews require muted + playsinline attributes on the
    // element itself before `play()` so muted autoplay is permitted.
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    let cancelled = false;
    let canPlayBound = false;
    let gestureBound = false;
    const channelToken = transitionEpochRef.current.current();
    const playbackToken = playbackEpochRef.current.next();

    const removeGestureRetry = () => {
      if (!gestureBound) return;
      gestureBound = false;
      window.removeEventListener("touchstart", onGestureRetry);
      window.removeEventListener("pointerdown", onGestureRetry);
      window.removeEventListener("touchend", onGestureRetry);
    };

    const removeCanPlayRetry = () => {
      if (!canPlayBound) return;
      canPlayBound = false;
      video.removeEventListener("canplay", onCanPlayRetry);
      video.removeEventListener("loadeddata", onCanPlayRetry);
    };

    const canAttempt = () =>
      !cancelled &&
      ownsPlaybackResult(transitionEpochRef.current, channelToken, playbackEpochRef.current, playbackToken) &&
      !userPausedRef.current;

    const start = () => {
      if (!canAttempt() || !video.paused) return;

      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      setAutoplayFailed(false);

      void video
        .play()
        .then(() => {
          if (!canAttempt()) return;
          removeCanPlayRetry();
          removeGestureRetry();
          setIsPlaying(true);
          setAutoplayFailed(false);
        })
        .catch(() => {
          if (!canAttempt()) return;
          setIsPlaying(false);
          if (video.readyState < 2 && !canPlayBound) {
            canPlayBound = true;
            video.addEventListener("canplay", onCanPlayRetry, { once: true });
            video.addEventListener("loadeddata", onCanPlayRetry, { once: true });
            return;
          }
          setAutoplayFailed(true);
          if (!gestureBound) {
            gestureBound = true;
            window.addEventListener("touchstart", onGestureRetry, { passive: true, once: true });
            window.addEventListener("pointerdown", onGestureRetry, { passive: true, once: true });
            window.addEventListener("touchend", onGestureRetry, { passive: true, once: true });
          }
        });
    };

    const onCanPlayRetry = () => {
      removeCanPlayRetry();
      start();
    };

    const onGestureRetry = () => {
      removeGestureRetry();
      start();
    };

    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const delay = window.setTimeout(start, autoplay ? 380 : isTouch ? 40 : 120);

    return () => {
      cancelled = true;
      window.clearTimeout(delay);
      removeCanPlayRetry();
      removeGestureRetry();
    };
  }, [activeId, autoplay, isVideoWork, shown?.id]);

  return (
    <div
      ref={rigRef}
      className="tv-active-rig"
      data-active={active ? "true" : "false"}
      data-theater={autoplay ? "true" : undefined}
      data-playing={videoReady && isPlaying ? "true" : "false"}
      data-video-ready={videoReady ? "true" : "false"}
      data-shown-id={shown?.id ?? ""}
      data-tuning={tuning ? "true" : "false"}
      aria-hidden={!active || undefined}
    >
      {/* Subtle ambient light cast by the active screen onto the bezel & night asphalt */}
      <div ref={ambientRef} className="tv-ambient" aria-hidden="true">
        {posterSrc ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="tv-ambient-halo"
              src={asset(posterSrc)}
              srcSet={srcSetFor(posterSrc)}
              sizes="28vw"
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="tv-ambient-ground"
              src={asset(posterSrc)}
              srcSet={srcSetFor(posterSrc)}
              sizes="28vw"
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </>
        ) : null}
        <div className="tv-ambient-bloom" />
      </div>

      {/* Screen aperture layered *underneath* `tv-alpha.webp` so the Photoshop
          alpha cutout masks the curved bezel edge with zero seam. */}
      <div className="tv-screen">
        <div ref={pictureRef} className="tv-picture">
          {isVideoWork ? (
            <video
              key={shown?.id ?? "video"}
              ref={videoRef}
              id="tv-video"
              className="tv-cover tv-video"
              src={shown?.videoSrc ? asset(shown.videoSrc) : undefined}
              poster={posterSrc ? asset(posterSrc) : undefined}
              preload={videoReady ? "auto" : "metadata"}
              muted
              loop
              playsInline
              onError={() => shown?.videoSrc && setBroken((prev) => ({ ...prev, [shown.videoSrc as string]: true }))}
              aria-label={shown ? label(shown.alt) : ""}
              draggable={false}
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={shown?.id ?? "empty"}
              className="tv-cover"
              src={shown ? asset(shown.src) : undefined}
              srcSet={shown ? srcSetFor(shown.src) : undefined}
              sizes={shown?.src ? "(max-width: 767px) 80vw, 55vw" : undefined}
              alt={shown ? label(shown.alt) : ""}
              loading="eager"
              decoding="async"
              draggable={false}
            />
          )}
        </div>
        <div className="tv-crt-optics" aria-hidden="true" />
        {activeHasVideo && !activeVideoBroken ? (
          <button
            type="button"
            className="tv-play-btn"
            data-tv-video-control
            data-playing={videoReady && isPlaying ? "true" : "false"}
            aria-label={playbackCopy.label}
            aria-pressed={videoReady && isPlaying}
            aria-controls={videoReady ? "tv-video" : undefined}
            disabled={!videoReady}
            onClick={toggleVideoPlayback}
          >
            <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor" aria-hidden="true">
              {isPlaying
                ? <path d="M7 5h4v14H7zm6 0h4v14h-4z" />
                : <path d="M8 5v14l11-7z" />}
            </svg>
          </button>
        ) : null}
        <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {playbackAnnouncement}
        </span>
        <div ref={staticRef} className="tv-static" aria-hidden="true" />
        <div ref={lineRef} className="tv-sync-line" aria-hidden="true" />
        <div ref={rollRef} className="tv-roll" aria-hidden="true" />
      </div>

      <Img
        className="tv-frame-alpha"
        src={alphaSrc}
        alt=""
        sizes="(max-aspect-ratio: 3/2) 295vh, 185vw"
        hidden
        loading="lazy"
        draggable={false}
        width={frameWidth}
        height={frameHeight}
      />
    </div>
  );
}
