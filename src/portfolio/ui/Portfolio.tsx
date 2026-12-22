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
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { t } from "../content/normalize";
import type { Language, PortfolioContent, SectionId } from "../content/types";
import {
  createHeroEntrance,
  createLoader,
  createSmoother,
  prefersReducedMotion,
  registerGsap,
  scrollToSection,
  setupChoreography,
} from "../scroll/choreography";
import { sectionFromHash } from "../scroll/hash-section";
import { motionPolicy } from "../scroll/motion-policy";
import { setupReveals } from "../scroll/reveals";
import { openTheater, type TheaterHandle } from "../scroll/theater";
import { focusAfterReveal } from "./focus-after-reveal";
import { cx } from "./cx";
import {
  Capabilities,
  Contact,
  Hero,
  Journey,
  Method,
  Works,
  videoAtPoint,
} from "./sections";

import { useLanguage, changeLanguage } from "./useLanguage";

const SEEN_KEY = "pf-preloaded";
const SECTIONS: SectionId[] = ["intro", "works", "capabilities", "method", "contact"];

type HeaderProps = {
  name: string;
  lang: Language;
  section: SectionId;
  navigation: PortfolioContent["navigation"];
  onLanguage: (lang: Language) => void;
  onNavigate: (section: SectionId) => void;
};

const Header = memo(function Header({ name, lang, section, navigation, onLanguage, onNavigate }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        <a
          href="#intro"
          className="header-item header-name"
          onClick={(event) => {
            event.preventDefault();
            onNavigate("intro");
          }}
        >
          {name}
        </a>
        <div className="header-item lang-switch" role="group" aria-label="Language">
          {(["zh", "en"] as const).map((code, index) => (
            <span key={code} className="lang-option">
              {index > 0 ? <span className="lang-divider" aria-hidden="true">|</span> : null}
              <button
                type="button"
                className={cx("lang", lang === code && "is-selected")}
                aria-pressed={lang === code}
                onMouseDown={(event) => {
                  if (event.button !== 0) return;
                  // Keep the pointer from selecting the label, but do not move
                  // focus: a scripted focus after a click is what makes Chrome
                  // paint the accent ring over the masthead as an orange box.
                  event.preventDefault();
                }}
                onClick={() => onLanguage(code)}
              >
                <span className="lang-long">{code === "zh" ? "中文" : "English"}</span>
                <span className="lang-short">{code === "zh" ? "Zh" : "En"}</span>
              </button>
            </span>
          ))}
        </div>
      </div>
      <nav className="nav" aria-label="Sections">
        {SECTIONS.map((id) => (
          <button
            key={id}
            type="button"
            className={cx("header-item nav-entry", section === id && "is-active")}
            data-section={id}
            aria-current={section === id ? "true" : undefined}
            onClick={() => onNavigate(id)}
            data-cursor="link"
          >
            <span className="nav-pill" aria-hidden="true" />
            <span className="nav-roll" data-text={t(navigation[id], lang)}>
              <span>{t(navigation[id], lang)}</span>
            </span>
          </button>
        ))}
      </nav>
    </header>
  );
});

/**
 * The loading screen: a CRT tuning to the wordmark. Four stacked copies of the
 * name — a dark ghost, the phosphor pass the scan reveals, and the red / cyan
 * guns that slip on lock. The flood is a *sibling*: white with the letters
 * punched out, so the camera can dive through the stem of the "I" into the
 * page behind it. Choreography lives in `scroll/choreography.ts#createLoader`.
 */
function Preloader({ name }: { name: string }) {
  const letters = Array.from(name.toUpperCase().replace(/\s+/g, ""));
  // The pivot is the stem the dive is aimed at: the "I" of BRAINENO.
  const pivot = 3;
  return (
    <>
      <div className="preloader" aria-hidden="true">
        <div className="preloader-stretch">
          <div className="preloader-word">
            <span className="preloader-word-ghost">{name}</span>
            <span className="preloader-word-lit">{name}</span>
            <span className="preloader-word-r">{name}</span>
            <span className="preloader-word-c">{name}</span>
          </div>
          <div className="preloader-beam" />
          <div className="preloader-wipe" />
          <span className="preloader-count">000</span>
        </div>
      </div>
      <div className="preloader-flood" aria-hidden="true">
        <span className="preloader-mark">
          {letters.slice(0, pivot).join("")}
          <span className="is-pivot">{letters[pivot] ?? "I"}</span>
          {letters.slice(pivot + 1).join("")}
        </span>
      </div>
    </>
  );
}

function Cursor({
  onHoverWork,
  syncRef,
}: {
  onHoverWork: (index: number) => void;
  syncRef: RefObject<(() => void) | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      syncRef.current = null;
      return;
    }
    const xTo = gsap.quickTo(el, "x", { duration: 0.08, ease: "power2.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.08, ease: "power2.out" });
    let visible = false;
    let pointerX = 0;
    let pointerY = 0;

    const evaluateTarget = (element: Element | null) => {
      const target = element?.closest<HTMLElement>("[data-cursor], a, button");
      el.dataset.state = target?.dataset.cursor ?? (target ? "link" : "");

      const worksSection = document.getElementById("works");
      const inRowsPhase =
        !worksSection?.dataset.tvPhase ||
        worksSection.dataset.tvPhase === "rows";

      if (inRowsPhase && worksSection) {
        const video = videoAtPoint(worksSection, pointerX, pointerY);

        /*
         * Keep the current channel while the pointer crosses transparent row
         * hit areas over the glass. This mirrors the delegated click behavior
         * and avoids powering the video off immediately before a pause/play
         * click.
         */
        if (video) return;
      }

      const row = inRowsPhase
        ? element?.closest<HTMLElement>(".work-row[data-work-index]")
        : null;

      if (row) {
        onHoverWork(Number(row.dataset.workIndex));
        return;
      }

      // The work list sits over the television, so the pointer must cross a
      // row gap and the cabinet before it reaches the glass. Keep the last
      // channel while it is still inside #works; only a different row or an
      // actual exit from the section should change the preview.
      if (inRowsPhase && worksSection && element && worksSection.contains(element)) return;

      if (!document.activeElement?.closest(".work-row")) {
        onHoverWork(-1);
      }
    };

    /*
     * Hit testing costs a `closest()` walk, a `#works` lookup and — over the
     * tube — two `querySelector`s plus a layout read. A 120 Hz pointer would
     * run all of that (and the React state it can trigger) three times per
     * painted frame for no visible gain, so the last event of a frame wins.
     */
    let queued = 0;
    let lastTarget: Element | null = null;

    const flush = () => {
      queued = 0;
      evaluateTarget(lastTarget);
    };

    const queue = (target: Element | null) => {
      lastTarget = target;
      if (!queued) queued = window.requestAnimationFrame(flush);
    };

    const cancelQueued = () => {
      if (!queued) return;
      window.cancelAnimationFrame(queued);
      queued = 0;
    };

    // Programmatic re-syncs (after the theater closes) must land immediately.
    syncRef.current = () => {
      if (!visible) return;
      cancelQueued();
      lastTarget = document.elementFromPoint(pointerX, pointerY);
      evaluateTarget(lastTarget);
    };

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!visible) {
        visible = true;
        gsap.set(el, { x: pointerX, y: pointerY, force3D: true });
        gsap.to(el, { autoAlpha: 1, duration: 0.16, ease: "power2.out" });
      }
      xTo(pointerX);
      yTo(pointerY);
      queue(event.target as Element | null);
    };
    const onLeave = () => {
      visible = false;
      cancelQueued();
      gsap.to(el, { autoAlpha: 0, duration: 0.16, ease: "power2.out" });
      if (!document.activeElement?.closest(".work-row")) onHoverWork(-1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      syncRef.current = null;
      cancelQueued();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [onHoverWork, syncRef]);

  return <div ref={ref} className="cursor" aria-hidden="true"><span className="cursor-dot" /></div>;
}

/** The index page: content is exactly what the build baked in. */
export default function Portfolio({ content }: { content: PortfolioContent }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const lastWorkRef = useRef(-1);
  const syncPointerRef = useRef<(() => void) | null>(null);
  const lang = useLanguage(content.identity.defaultLanguage);
  const [section, setSection] = useState<SectionId>("intro");
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | null>(null);
  const [activeWork, setActiveWork] = useState(-1);
  const [tuningWork, setTuningWork] = useState(-1);
  const setTuningWorkRef = useRef(setTuningWork);
  const [theaterWork, setTheaterWork] = useState(-1);
  // The sheet outlives the theater by one exit animation (see `closeWork`).
  const [sheetWork, setSheetWork] = useState(-1);
  const theaterRef = useRef<TheaterHandle | null>(null);
  const closingRef = useRef<Promise<void> | null>(null);
  const layoutDirtyRef = useRef(false);
  // The dialog owns the camera until it closes. Translating its copy must not
  // revert the scroll context underneath that camera or overwrite its phase.
  const [theaterLanguage, setTheaterLanguage] = useState<Language | null>(null);
  const layoutLanguage = theaterLanguage ?? lang;
  const theaterIndexRef = useRef(-1);
  const shownTheaterRef = useRef(-1);
  /** Scroll progress (0–1) carried across a choreography rebuild. */
  const scrollMemoryRef = useRef<{ progress: number; worksTop: number | null } | null>(null);
  const stepDirectionRef = useRef<1 | -1>(1);
  const [layoutKey, setLayoutKey] = useState(0);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    document.title = t(content.identity.pageTitle, lang) || content.identity.name;
  }, [lang, content.identity]);

  // Focus rings belong to keyboards only. Several controls here are focused
  // from a pointer-down (the language switch, the index rows, the sheet
  // navigation) so their own scroll handling wins; Chrome then treats the
  // scripted focus as visible and paints the accent ring as an orange box over
  // the page. The mode is tracked here and the stylesheet draws the ring only
  // while `data-input="keys"`.
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") scope.dataset.input = "keys";
    };
    const onPointer = () => {
      scope.dataset.input = "pointer";
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);

  const preview = useCallback((index: number) => {
    // While a project is screening, the tube belongs to it: hover/scroll
    // tuning from the (hidden) index is ignored until the theater closes.
    if (theaterIndexRef.current >= 0) return;
    if (index >= 0) lastWorkRef.current = index;
    setActiveWork((current) => (current === index ? current : index));
  }, []);

  const workCount = content.works.items.length;

  const openWork = useCallback((index: number) => {
    const section = scopeRef.current?.querySelector<HTMLElement>("#works");
    if (!section || closingRef.current || index < 0 || index >= workCount) return;
    if (theaterIndexRef.current < 0) {
      const phase = section.dataset.tvPhase;
      if (phase && phase !== "rows") return;
      setTheaterLanguage(lang);
    }
    theaterIndexRef.current = index;
    lastWorkRef.current = index;
    setTuningWork(-1);
    setTheaterWork(index);
    setSheetWork(index);
    setActiveWork(index);
  }, [workCount, lang]);

  // The sheet is rendered by the state change above; the zoom timeline is
  // built right after that commit so it can find the sheet's text to reveal.
  // Switching projects inside the theater only remounts the keyed project
  // copy; `swap` reveals it while the nav (prev / next / close) stays put.
  useLayoutEffect(() => {
    const previous = shownTheaterRef.current;
    shownTheaterRef.current = theaterWork;
    if (theaterWork < 0) {
      if (previous < 0) return;
      const row = scopeRef.current?.querySelector<HTMLButtonElement>(`.work-row[data-work-index="${previous}"] .work-row-hit`);
      return focusAfterReveal(row ?? null, document.activeElement);
    }
    if (theaterRef.current) {
      if (previous >= 0 && previous !== theaterWork) theaterRef.current.swap(stepDirectionRef.current);
      else if (!closingRef.current) theaterRef.current.relabel();
      return;
    }
    const section = scopeRef.current?.querySelector<HTMLElement>("#works");
    if (!section) return;
    const handle = openTheater(section);
    if (!handle) {
      theaterIndexRef.current = -1;
      setTheaterWork(-1);
      setSheetWork(-1);
      setTheaterLanguage(null);
      return;
    }
    theaterRef.current = handle;
  }, [theaterWork, lang]);

  const closeWork = useCallback(() => {
    if (closingRef.current) return closingRef.current;
    const handle = theaterRef.current;
    if (!handle) return Promise.resolve();
    const closing = handle.close().then(() => {
      if (theaterRef.current !== handle) return;
      theaterRef.current = null;
      closingRef.current = null;
      theaterIndexRef.current = -1;
      setTheaterWork(-1);
      setSheetWork(-1);
      setActiveWork(-1);
      setTuningWork(-1);
      setTheaterLanguage(null);
      if (layoutDirtyRef.current) {
        layoutDirtyRef.current = false;
        setLayoutKey((key) => key + 1);
      }
      syncPointerRef.current?.();
    });
    closingRef.current = closing;
    return closing;
  }, []);

  useEffect(() => () => {
    const handle = theaterRef.current;
    theaterRef.current = null;
    closingRef.current = null;
    handle?.dispose();
  }, []);

  const stepWork = useCallback(
    (delta: 1 | -1) => {
      const current = theaterIndexRef.current;
      if (current < 0 || closingRef.current) return;
      stepDirectionRef.current = delta;
      openWork((current + delta + workCount) % workCount);
    },
    [openWork, workCount]
  );

  // Keyboard: Esc leaves the theater, arrows change project; resize re-fits
  // the glass to the new stage.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (theaterIndexRef.current < 0) return;
      if (event.key === "Escape") closeWork();
      else if (event.key === "ArrowRight") stepWork(1);
      else if (event.key === "ArrowLeft") stepWork(-1);
    };
    /*
     * A dragged window edge fires `resize` at pointer rate, and every call
     * measures the stage and restarts a 0.35 s tween. Coalescing to one refit
     * per frame leaves the same resting geometry without the churn.
     */
    let refitFrame = 0;
    const onResize = () => {
      if (refitFrame) return;
      refitFrame = window.requestAnimationFrame(() => {
        refitFrame = 0;
        theaterRef.current?.refit();
      });
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      if (refitFrame) window.cancelAnimationFrame(refitFrame);
    };
  }, [closeWork, stepWork]);

  const navigate = useCallback((id: SectionId) => {
    void closeWork().then(() => {
      window.requestAnimationFrame(() => {
        setSection(id);
        scrollToSection(id);
      });
    });
  }, [closeWork]);

  useEffect(() => {
    let width = window.innerWidth;
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (Math.abs(window.innerWidth - width) < 2) return;
        width = window.innerWidth;
        if (theaterIndexRef.current >= 0) {
          layoutDirtyRef.current = true;
          theaterRef.current?.refit();
          return;
        }
        setLayoutKey((key) => key + 1);
      }, 250);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    // Belt and braces for the parse-time reset in `app/layout.tsx`: a browser
    // can hand the restored offset back once the DOM is interactive, and the
    // smoother would then adopt it as its starting position. Only re-assert it
    // when that reset actually ran (never on a deep link or a back navigation).
    if (document.documentElement.dataset.boot === "top" && window.scrollY > 0) {
      window.scrollTo(0, 0);
    }
    registerGsap();
    const smoother = createSmoother();
    const scope = scopeRef.current;
    if (!scope) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncSmootherMotion = () => {
      smoother.smooth(motionPolicy(motionQuery.matches).smoothScroll);
    };
    motionQuery.addEventListener("change", syncSmootherMotion);
    // JavaScript is alive — the parse-time script already flagged `<html>`
    // with `js`, and with that class on, CSS may paint the preloader (#60).
    // The preloader countdown and its hideLoader partner below own it from
    // here: a no-JS or dead-script visit landed on the content directly.
    const preloader = scope.querySelector<HTMLElement>(".preloader");
    const flood = scope.querySelector<HTMLElement>(".preloader-flood");
    const heroImage = scope.querySelector<HTMLImageElement>(".hero-photo");
    const entrance = createHeroEntrance();
    let cancelled = false;
    let announceTimer = 0;
    // The loader is never unmounted: it is parked outside the flow once done.
    const hideLoader = () => {
      if (announceTimer) window.clearTimeout(announceTimer);
      if (preloader) preloader.style.display = "none";
      if (flood) flood.style.display = "none";
      setLoadStatus("ready");
    };

    // Reduced motion means *no* motion, not the same motion, quicker. The two
    // pieces that cannot be made "short enough" are the full-screen loading
    // overlay and the 1.5 s hero reveal, so both are skipped: the page is just
    // there, already in its final pose. Scroll choreography, the booth and the
    // television each check the same media query on their own.
    if (prefersReducedMotion()) {
      hideLoader();
      entrance.progress(1);
      smoother.paused(false);
      return () => {
        motionQuery.removeEventListener("change", syncSmootherMotion);
        entrance.revert();
        ScrollSmoother.get()?.kill();
      };
    }

    let quick = false;
    try { quick = window.sessionStorage.getItem(SEEN_KEY) === "1"; } catch { /* Storage is optional. */ }
    const markSeen = () => {
      try { window.sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* Still dismiss the loader. */ }
    };
    // Announce on the next task rather than synchronously deriving render state
    // inside the effect. If readiness wins first, hideLoader cancels the timer.
    announceTimer = window.setTimeout(() => {
      if (!cancelled) setLoadStatus("loading");
    }, 0);
    smoother.paused(true);
    // A repeat visit in the same session halves every beat; the ready promise
    // still gates the finish, so the loader never ends before the page is up.
    const loader = preloader && flood ? createLoader(preloader, flood, quick) : null;
    const intro = loader?.intro ?? gsap.timeline();

    const ready = Promise.race([
      Promise.all([
        document.fonts?.ready ?? Promise.resolve(),
        heroImage?.decode().catch(() => undefined) ?? Promise.resolve(),
      ]),
      new Promise((resolve) => window.setTimeout(resolve, 3200)),
    ]);

    let outro: gsap.core.Timeline | undefined;
    const onMotionPreferenceChange = () => {
      syncSmootherMotion();
      if (!motionQuery.matches || cancelled) return;
      cancelled = true;
      if (announceTimer) window.clearTimeout(announceTimer);
      intro.kill();
      outro?.kill();
      entrance.progress(1);
      smoother.paused(false);
      hideLoader();
    };
    motionQuery.removeEventListener("change", syncSmootherMotion);
    motionQuery.addEventListener("change", onMotionPreferenceChange);
    void ready.then(() => {
      if (cancelled) return;
      const delay = intro.isActive() ? intro.duration() - intro.time() : 0;
      if (!loader) {
        entrance.play();
        smoother.paused(false);
        markSeen();
        hideLoader();
        return;
      }
      // The hero entrance starts while the camera is still inside the "I", so
      // the dive lands on a page that is already arriving.
      outro = loader.reveal({
        delay,
        entrance: () => entrance.play(),
        done: () => {
          smoother.paused(false);
          markSeen();
          hideLoader();
        },
      });
    });

    return () => {
      cancelled = true;
      motionQuery.removeEventListener("change", onMotionPreferenceChange);
      if (announceTimer) window.clearTimeout(announceTimer);
      intro.kill();
      outro?.kill();
      entrance.revert();
      smoother.paused(false);
      ScrollSmoother.get()?.kill();
    };
  }, []);

  // Keep public section hashes meaningful after ScrollSmoother has wrapped the
  // document and ScrollTrigger has inserted pin spacing. Wait until the loader
  // releases scrolling, refresh geometry, then align through the smoother API.
  useEffect(() => {
    let measureFrame = 0;
    let scrollFrame = 0;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;

    const alignHash = (initial = false) => {
      const target = sectionFromHash(window.location.hash);
      if (loadStatus !== "ready" || !target) return;
      // The layout script deliberately preserves back/forward restoration; do
      // not replace that exact position with an older deep-link hash.
      if (initial && navigation?.type === "back_forward") return;

      setSection(target);
      if (measureFrame) window.cancelAnimationFrame(measureFrame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      measureFrame = window.requestAnimationFrame(() => {
        measureFrame = 0;
        ScrollTrigger.refresh();
        scrollFrame = window.requestAnimationFrame(() => {
          scrollFrame = 0;
          if (sectionFromHash(window.location.hash) === target) scrollToSection(target);
        });
      });
    };

    const onHashChange = () => alignHash();
    window.addEventListener("hashchange", onHashChange);
    alignHash(true);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      if (measureFrame) window.cancelAnimationFrame(measureFrame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    };
  }, [loadStatus]);

  // One-shot entrances own a stable context; resize and language changes rebuild
  // pins/scrubs below but do not tear these triggers down or replay completed copy.
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    return setupReveals(scope);
  }, []);

  // Pause infinite decorative CSS animations (TV static/caret, capability
  // plates, method pulse rings) while their section is offscreen so the
  // compositor stays idle when the reader is elsewhere on the page (#66).
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || typeof IntersectionObserver === "undefined") return;
    const targets = scope.querySelectorAll<HTMLElement>("#works, #capabilities, #method");
    if (!targets.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          (entry.target as HTMLElement).dataset.inView = entry.isIntersecting ? "true" : "false";
        }
      },
      { rootMargin: "160px 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setTuningWorkRef.current = setTuningWork;
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const teardown = setupChoreography({
      scope,
      onSection: setSection,
      onWork: preview,
      onTuningWork: (index) => {
        if (theaterIndexRef.current >= 0) return;
        setTuningWorkRef.current((current) => (current === index ? current : index));
      },
      lastWork: () => lastWorkRef.current,
      syncPointer: () => syncPointerRef.current?.(),
    });
    // Rebuilding the choreography (language switch, resize) first reverts every
    // pin, which collapses the pin spacing and clamps the scroll position — the
    // page used to land thousands of pixels away from where the reader was, and
    // the focus-scroll of the next click then hit the wrong row. Put the reader
    // back at the same relative progress once the new pins are measured.
    const resume = scrollMemoryRef.current;
    scrollMemoryRef.current = null;
    let frame = 0;
    if (resume !== null) {
      frame = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const smoother = ScrollSmoother.get();
        const list = scope.querySelector<HTMLElement>(".works-list");
        const target = resume.worksTop !== null && list
          ? (smoother?.offset(list, "top top") ?? list.getBoundingClientRect().top + window.scrollY) - resume.worksTop
          : resume.progress * ScrollTrigger.maxScroll(window);
        if (smoother) smoother.scrollTop(target);
        else window.scrollTo(0, target);
      });
    }
    return () => {
      window.cancelAnimationFrame(frame);
      const max = ScrollTrigger.maxScroll(window);
      const y = ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
      const works = scope.querySelector<HTMLElement>("#works")?.getBoundingClientRect();
      const list = scope.querySelector<HTMLElement>(".works-list");
      scrollMemoryRef.current = max > 0 ? {
        progress: Math.min(1, Math.max(0, y / max)),
        worksTop: works && works.top <= 0 && works.bottom > window.innerHeight && list ? list.getBoundingClientRect().top : null,
      } : null;
      teardown();
    };
    // `layoutKey` bumps on a viewport-size change: the choreography measures the
    // DOM, so it has to be rebuilt against the new geometry.
  }, [layoutLanguage, layoutKey, preview]);

  const loadAnnouncement = loadStatus === null
    ? ""
    : lang === "zh"
      ? loadStatus === "loading" ? "页面正在加载，请稍候。" : "页面已就绪。"
      : loadStatus === "loading" ? "Loading portfolio, please wait." : "Portfolio ready.";

  return (
    <div ref={scopeRef} className={cx("pf", lang === "zh" && "lang-zh")}>
      <a className="skip-link" href="#main-content">
        {lang === "zh" ? "跳到主要内容" : "Skip to main content"}
      </a>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {loadAnnouncement}
      </p>
      <Preloader name={content.identity.name} />
      {/* The glass the dive passes through: positioned every frame by
          `createDive`, invisible until the sheet is on the tube. */}
      <div className="tv-glass" aria-hidden="true" />
      <Cursor onHoverWork={preview} syncRef={syncPointerRef} />
      <Header
        name={content.identity.name}
        lang={lang}
        section={section}
        navigation={content.navigation}
        onLanguage={changeLanguage}
        onNavigate={navigate}
      />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="main-content" tabIndex={-1} aria-busy={loadStatus === "loading"}>
            <Hero lang={lang} content={content.hero} name={content.identity.name} />
            <Journey lang={lang} content={content.intro} name={content.identity.name} />
            <Works
              lang={lang}
              content={content.works}
              email={content.contact.email}
              activeIndex={activeWork}
              tuningIndex={tuningWork}
              theaterIndex={theaterWork}
              sheetIndex={sheetWork}
              onPreview={preview}
              onOpen={openWork}
              onClose={closeWork}
              onStep={stepWork}
            />
            <Capabilities
              lang={lang}
              content={content.capabilities}
              works={content.works.items}
            />
            <Method lang={lang} content={content.method} />
            <Contact lang={lang} content={content.contact} />
          </main>
        </div>
      </div>
    </div>
  );
}
