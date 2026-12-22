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

import Link from "next/link";
import { memo, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import TvShowreel from "./TvShowreel";
import { Img } from "./Img";
import { asset } from "../seo/asset";
import { t } from "../content/normalize";
import type { Language, PortfolioContent } from "../content/types";
import { cx } from "./cx";
import { PhoneBoothModel } from "./PhoneBoothModel";
import { WorkTitle } from "./WorkTitle";
import { ArrowIcon } from "./Arrow";
import { containsPoint } from "./tv-transition";
import { CapabilityPlatesSvg, MethodStepPlate } from "./EditorialPlates";

type SectionProps<K extends keyof PortfolioContent> = {
  lang: Language;
  content: PortfolioContent[K];
};

export const Hero = memo(function Hero({ lang, content, name }: SectionProps<"hero"> & { name: string }) {
  const zh = lang === "zh";
  return (
    <section id="intro" className="hero" aria-label={name}>
      {/* The masthead already carries the name in the header, so the hero keeps
          it for the document outline only. */}
      <h1 className="sr-only">{name}</h1>
      <div className="hero-box">
        <div className="hero-type">
          {content.headlines.map((headline, index) => (
            <div
              key={index}
              className={cx("hero-word", `hero-word-${index + 1}`, zh && "is-zh")}
            >
              <span className="hero-word-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="hero-word-mask">
                <span className="hero-word-text">{t(headline, lang)}</span>
              </span>
            </div>
          ))}
        </div>
        {[1, 2].map((bar) => (
          <div key={bar} className={`hero-bar hero-bar-${bar}`} aria-hidden="true">
            {/* A 6vw strip. `lazy` keeps Next from emitting a second
                `<link rel=preload>` for the same picture at a different width —
                the hero photo below is the one worth a round trip. */}
            <Img
              className="hero-bar-image"
              src={content.image.src}
              alt=""
              sizes="6vw"
              loading="lazy"
              draggable={false}
              hidden
              water="strong"
            />
          </div>
        ))}
        <div className="hero-photo-box">
          <div className="hero-photo-reveal">
            <div className="hero-photo-zoom">
              <Img
                className="hero-photo"
                src={content.image.src}
                alt={t(content.image.alt, lang)}
                sizes="(max-width: 767px) 56vw, 45vw"
                priority
                draggable={false}
                water="subtle"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

/** Split copy into spans the scroll choreography can light up one by one.
 *  Latin text breaks on words; CJK text (no spaces) breaks after punctuation
 *  so each clause reads as a unit instead of a per-character flicker. */
export function Words({ text }: { text: string }) {
  const cjk = /[\u3400-\u9fff]/.test(text);
  const parts = cjk ? text.split(/(?<=[，。、；：！？—）」』])/) : text.split(/\s+/);
  return (
    <>
      {parts.filter(Boolean).map((part, index) => (
        <span key={index} className="copy-word">
          {part}
          {cjk ? "" : " "}
        </span>
      ))}
    </>
  );
}

/** First sentence of the biography becomes the lead, the rest the body. */
function splitLead(text: string): [string, string] {
  const match = text.match(/^(.+?[。！？]|.+?[.!?](?=\s))\s*([\s\S]*)$/);
  if (!match || !match[2]) return [text, ""];
  return [match[1].trim(), match[2].trim()];
}

type JourneyProps = SectionProps<"intro"> & { name: string };

export const Journey = memo(function Journey({ lang, content, name }: JourneyProps) {
  const zh = lang === "zh";
  const [lead, body] = splitLead(t(content.primaryText, lang));
  const heading = t(content.heading, lang);
  // The lead is set as a two-line lockup — the name, then the role — which is
  // what gives the block its hierarchy in both languages. The split is only
  // attempted when the sentence really opens with the name (or, failing that,
  // with a comma clause), so edited copy can never be cut mid-thought.
  const leadParts = (() => {
    const cleanName = (value: string) =>
      value.replace(/[，,]\s*$/, "").trim();
    const cleanRole = (value: string) =>
      value.replace(/[。．.!?！？]+\s*$/, "").trim();

    if (lead.startsWith(name)) {
      const tail = lead.slice(name.length);
      const cut =
        name.length + (/^[，,]/.test(tail) ? 1 : 0);
      const rest = lead.slice(cut).trim();

      return rest
        ? ([
            cleanName(lead.slice(0, cut)),
            cleanRole(rest),
          ] as const)
        : null;
    }

    const comma = lead.search(/[，,]/);
    if (comma > 0) {
      const rest = lead.slice(comma + 1).trim();
      return rest
        ? ([
            cleanName(lead.slice(0, comma + 1)),
            cleanRole(rest),
          ] as const)
        : null;
    }

    return null;
  })();
  return (
    <section className="journey" aria-label={heading}>
      <div className="journey-twilight" aria-hidden="true" />
      <div className="story-layer">
        <div className="story-visual">
          {/* Keep the document outline without a second visible label. */}
          <h2 className="sr-only">{heading}</h2>
          <div className="story-photo-box">
            <div className="story-photo-mask">
              <Img
                className="story-photo"
                src={content.portrait.src}
                alt={t(content.portrait.alt, lang)}
                sizes="(max-width: 1023px) 72vw, 27vw"
                // Intro media is fetched and decoded before the pin is measured.
                loading="eager"
                decoding="async"
                water={false}
              />
            </div>
            {t(content.portraitCredit, lang) ? (
              <div className="story-credit" aria-hidden="true">
                <span>{t(content.portraitCredit, lang)}</span>
                <i className="story-credit-ball" />
              </div>
            ) : null}
          </div>
        </div>
        <div className="story-copy">
          <div className="story-copy-inner">
            <p className={cx("copy copy-lead", zh && "is-zh")}>
              {leadParts ? (
                <>
                  <span className="copy-lead-name">{leadParts[0]}</span>
                  <span className="copy-lead-role"><Words text={leadParts[1]} /></span>
                </>
              ) : (
                <Words text={lead} />
              )}
            </p>
            {body ? (
              <p className={cx("copy copy-body", zh && "is-zh")}>
                <Words text={body} />
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="rail-stage">
        <div
          className="rail"
          role="region"
          tabIndex={0}
          aria-label={zh ? `项目图片画廊，共 ${content.gallery.length} 张` : `Project image gallery, ${content.gallery.length} images`}
        >
          {content.gallery.map((image, index) => (
            <figure key={`${image.src}-${index}`} className="rail-item">
              <Img
                className="rail-image"
                src={image.src}
                alt={t(image.alt, lang)}
                sizes="(max-width: 1023px) 78vw, 40vw"
                // Eager + decoded before ScrollTrigger.refresh(): a lazy fetch
                // or a late decode during the fling is a visible pop in the
                // pinned gallery and re-measures the pin at the worst moment.
                loading="eager"
                decoding="async"
              />
              <figcaption className="rail-caption" aria-hidden="true">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{String(content.gallery.length).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="coda">
        <p className={cx("copy coda-text", zh && "is-zh")}>
          <Words text={t(content.secondaryText, lang)} />
        </p>

        <div className="coda-media">
          {content.accentImages.map((image, index) => (
            <Img
              key={`${image.src}-${index}`}
              className={`coda-pic coda-pic-${index + 1}`}
              src={image.src}
              alt={t(image.alt, lang)}
              sizes={
                index === 0
                  ? "(max-width: 1023px) 78vw, 42vw"
                  : "(max-width: 1023px) 42vw, 20vw"
              }
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * The call sign, drawn on the television's own glass: `@BrainEno` in phosphor
 * above the address, which types itself out behind a block caret. Positioned
 * and clipped to the screen (`.tv-msg-layer` uses the same --screen-* geometry
 * as the rest of the set), so both lines always sit inside the bezel of
 * `tv-alpha.webp`; type sizes are container units (cqi) for the same reason.
 */
export const TvMessage = memo(function TvMessage({ email }: { email: string }) {
  return (
    <div className="tv-msg-layer" aria-hidden="true">
      <div className="tv-msg-portal" />
      <div className="tv-msg-rig">
        <div className="tv-msg-raster" />
        <div className="tv-msg-flash" />
        <p className="tv-msg-handle">@BrainEno</p>
        <p className="tv-msg-mail">
          {Array.from(email).map((char, index) => (
            <span key={index} className="tv-msg-char">
              {char}
            </span>
          ))}
        </p>
      </div>
      <div className="tv-msg-static" />
    </div>
  );
});

type WorksProps = SectionProps<"works"> & {
  email: string;
  activeIndex: number;
  /** Index currently under the mobile tuner line while dragging before lock. */
  tuningIndex: number;
  /** Index of the work opened in the theater, or -1 while browsing the index. */
  theaterIndex: number;
  /**
   * Work whose sheet is rendered. Equal to `theaterIndex` while screening, but
   * it outlives the theater by one exit animation so the copy can fade out
   * instead of being unmounted mid-transition.
   */
  sheetIndex: number;
  onPreview: (index: number) => void;
  onOpen: (index: number) => void;
  onClose: () => void;
  onStep: (delta: 1 | -1) => void;
};

/**
 * Return the active video when a viewport point is inside the CRT glass.
 *
 * The works rows and theater sheet intentionally remain visually above the
 * photograph. Their transparent hit areas can therefore receive the pointer
 * even when the pointer is visually over the tube. This helper lets those
 * layers delegate a glass click to the video without changing z-index or
 * covering the project copy with the television photograph.
 */
export function videoAtPoint(
  scope: ParentNode,
  clientX: number,
  clientY: number
): HTMLVideoElement | null {
  const screen = scope.querySelector<HTMLElement>(".tv-screen");
  const video = scope.querySelector<HTMLVideoElement>(".tv-video");

  if (!screen || !video) return null;

  const rig = video.closest<HTMLElement>(".tv-active-rig");
  if (rig?.dataset.active !== "true") return null;

  const rect = screen.getBoundingClientRect();
  return containsPoint(rect, clientX, clientY) ? video : null;
}

/**
 * Resolve the semantic playback button under a point in the CRT glass. The
 * actual `.works-list` is intentionally above the TV photograph for legible
 * copy, so row and theater hit areas delegate glass gestures to the television's
 * own control without adding a second play/pause button to the works index.
 */
export function videoControlAtPoint(
  scope: ParentNode,
  clientX: number,
  clientY: number
): HTMLButtonElement | null {
  const video = videoAtPoint(scope, clientX, clientY);
  if (!video) return null;
  const control = scope.querySelector<HTMLButtonElement>("[data-tv-video-control]");
  // Keep disabled controls in the delegation path during a channel change:
  // clicking the glass must not fall through and open the theater underneath.
  return control;
}

export function Works({
  lang,
  content,
  email,
  activeIndex,
  tuningIndex,
  theaterIndex,
  sheetIndex,
  onPreview,
  onOpen,
  onClose,
  onStep,
}: WorksProps) {
  const zh = lang === "zh";
  const active = activeIndex >= 0 ? content.items[activeIndex] : undefined;
  const featured = sheetIndex >= 0 ? content.items[sheetIndex] : undefined;
  const theaterOpen = theaterIndex >= 0;
  const displayChannelIndex = theaterOpen
    ? activeIndex
    : tuningIndex >= 0
      ? tuningIndex
      : activeIndex;
  const displayWork = displayChannelIndex >= 0 ? content.items[displayChannelIndex] : undefined;
  const isTuning = !theaterOpen && tuningIndex >= 0 && tuningIndex !== activeIndex;
  const preloadSrcs = content.items.map((item) => item.video?.poster || item.image.src);
  const { screen, width, height, src, alphaSrc } = content.tv;
  const tvStyle = {
    "--tv-ratio": `${width} / ${height}`,
    "--tv-aspect": `${width / height}`,
    "--screen-top": `${screen.top}%`,
    "--screen-left": `${screen.left}%`,
    "--screen-width": `${screen.width}%`,
    "--screen-height": `${screen.height}%`,
    "--screen-cx": `${screen.left + screen.width / 2}%`,
    "--screen-cy": `${screen.top + screen.height / 2}%`,
    "--screen-cx-ratio": String((screen.left + screen.width / 2) / 100),
    "--screen-cy-ratio": String((screen.top + screen.height / 2) / 100),
  } as CSSProperties;

  return (
    <section id="works" className="works" aria-label={t(content.heading, lang)}>
      <div className="tv-stage">
        <div className="tv-anchor" style={tvStyle}>
          {/* The camera: `createDive` scales this wrapper about the middle of
              the screen until the glass covers the viewport. */}
          <div className="tv-zoom">
            <div className="tv-box">
            {/* Base television photograph (`tv.webp`): rendered untouched whenever
                no work is hovered and again once the works list scrolls past into
                the `@BrainEno` zoom & opacity exit. */}
            <Img
              className="tv-frame"
              src={src}
              alt=""
              sizes="(max-aspect-ratio: 3/2) 295vh, 185vw"
              hidden
              loading="lazy"
              draggable={false}
              width={width}
              height={height}
            />
            <TvShowreel
              active={
                active
                  ? {
                      id: active.id,
                      src: active.image.src,
                      alt: active.image.alt,
                      videoSrc: active.video?.previewSrc || active.video?.src,
                      videoPoster: active.video?.poster,
                    }
                  : null
              }
              alphaSrc={alphaSrc || src}
              frameWidth={width}
              frameHeight={height}
              label={(text) => t(text, lang)}
              language={lang}
              autoplay={theaterOpen}
              tuning={isTuning}
              preloadSrcs={preloadSrcs}
            />
            <TvMessage email={email} />
            {/* Channel number flashed in the tube's corner after each change. */}
            <div className="tv-osd-layer" aria-hidden="true">
              {displayWork ? (
                <span key={displayWork.id} className="tv-osd">
                  CH {String(displayChannelIndex + 1).padStart(2, "0")}
                </span>
              ) : null}
            </div>
            </div>
          </div>
        </div>
        <div className="tv-seam" aria-hidden="true" />
        <div className="tv-scrim" aria-hidden="true" />
        <div className="tv-tune" aria-hidden="true">
          <span className="tv-tune-noise" />
        </div>
        {/* Theater: the room darkens around the set while a project plays. */}
        <div className="tv-theater-veil" aria-hidden="true" />
        <div
          className="tv-sheet"
          role="dialog"
          aria-modal={theaterOpen || undefined}
          aria-hidden={!theaterOpen || undefined}
          aria-label={featured ? t(featured.title, lang) : undefined}
          onClick={(event) => {
            const target = event.target as Element;

            // Real theater controls always keep their own behavior.
            if (target.closest("button, a")) return;

            const works = event.currentTarget.closest(".works");
            const control = works
              ? videoControlAtPoint(works, event.clientX, event.clientY)
              : null;

            if (!works || !control) return;

            event.preventDefault();
            event.stopPropagation();

            // The playback button is outside .tv-sheet, so this cannot recurse.
            control.click();
          }}
        >
          {featured ? (
            <div className="tv-sheet-inner">
              {/* Only the project copy is keyed: switching works remounts this
                  block (and `TheaterHandle.swap` reveals it), while the nav
                  below stays mounted for the whole screening — it never loses
                  its visibility or the keyboard focus. */}
              <div key={featured.id} className="tv-sheet-content">
                <div className="tv-sheet-top">
                  <span className="tv-sheet-mask">
                    <span className="tv-sheet-reveal tv-sheet-index">
                      {String(sheetIndex + 1).padStart(2, "0")} / {String(content.items.length).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="tv-sheet-mask">
                    <span className={cx("tv-sheet-reveal tv-sheet-kicker", zh && "is-zh")}>
                      {t(content.heading, lang)}
                    </span>
                  </span>
                </div>
                <h3 className="tv-sheet-title">
                  <span className="tv-sheet-mask">
                    <span className={cx("tv-sheet-reveal", /[\u3400-\u9fff]/.test(t(featured.title, lang)) && "is-zh")}>
                      {t(featured.title, lang)}
                    </span>
                  </span>
                </h3>
                <ul className="tv-sheet-meta">
                  <li className="tv-sheet-mask"><span className="tv-sheet-reveal">{featured.year}</span></li>
                  {t(featured.credit, lang)
                    .split("·")
                    .map((tag) => tag.trim())
                    .filter(Boolean)
                    .map((tag) => (
                      <li key={tag} className="tv-sheet-mask">
                        <span className={cx("tv-sheet-reveal", zh && "is-zh")}>/ {tag}</span>
                      </li>
                    ))}
                </ul>
                <p className={cx("tv-sheet-fade tv-sheet-copy", zh && "is-zh")}>{t(featured.description, lang)}</p>
                <div className="tv-sheet-fade tv-sheet-actions">
                  {featured.liveUrl ? (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="tv-sheet-link tv-sheet-link-url"
                      data-cursor="link"
                    >
                      <span>{featured.liveUrl}</span>
                      <span aria-hidden="true">
                        <ArrowIcon />
                      </span>
                    </a>
                  ) : featured.isPrivate ? (
                    <p className="tv-sheet-access">
                      {zh
                        ? "私有项目 · 源码暂不公开，本页仅展示项目说明与预览。"
                        : "Private project · Source is not public; this page presents project notes and previews only."}
                    </p>
                  ) : featured.url ? (
                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noreferrer"
                      className="tv-sheet-link"
                      data-cursor="link"
                    >
                      <span>{zh ? "查看仓库" : "Open repository"}</span>
                      <span aria-hidden="true">
                        <ArrowIcon />
                      </span>
                    </a>
                  ) : null}
                </div>
              </div>
              <nav
                className="tv-sheet-nav"
                aria-label={zh ? "项目切换" : "Project navigation"}
                onMouseDown={(event) => {
                  if (event.button !== 0) return;
                  const button = (event.target as Element).closest<HTMLButtonElement>("button");
                  if (!button) return;
                  event.preventDefault();
                  button.focus({ preventScroll: true });
                }}
              >
                <button
                  type="button"
                  className="tv-sheet-btn"
                  onClick={() => onStep(-1)}
                  disabled={!theaterOpen}
                  aria-label={zh ? "上一个项目" : "Previous project"}
                  data-cursor="link"
                >
                  <span className="tv-sheet-btn-icon" aria-hidden="true">←</span>
                  <span className={cx("tv-sheet-btn-label", zh && "is-zh")}>{zh ? "上一个" : "Previous"}</span>
                </button>
                <button
                  type="button"
                  className="tv-sheet-btn"
                  onClick={() => onStep(1)}
                  disabled={!theaterOpen}
                  aria-label={zh ? "下一个项目" : "Next project"}
                  data-cursor="link"
                >
                  <span className={cx("tv-sheet-btn-label", zh && "is-zh")}>{zh ? "下一个" : "Next"}</span>
                  <span className="tv-sheet-btn-icon" aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  className="tv-sheet-btn tv-sheet-close"
                  onClick={onClose}
                  disabled={!theaterOpen}
                  aria-label={zh ? "关闭放映，返回作品列表" : "Close and return to the works index"}
                  data-cursor="link"
                >
                  <span className={cx("tv-sheet-btn-label", zh && "is-zh")}>{zh ? "关闭" : "Close"}</span>
                  <span className="tv-sheet-btn-icon tv-sheet-btn-x" aria-hidden="true">×</span>
                </button>
              </nav>
            </div>
          ) : null}
        </div>
      </div>

      <div className="works-list">
        <h2 className="sr-only">{t(content.heading, lang)}</h2>
        <ol
          className="work-rows"
          onMouseLeave={(event) => {
            const works = event.currentTarget.closest(".works");
            const related = event.relatedTarget as Node | null;
            // The glass and the work list overlap visually. Leaving the list
            // for any part of this section is the bridge to the screen, not a
            // request to turn the current channel off.
            if (works && related && works.contains(related)) return;
            onPreview(-1);
          }}
          onBlur={(event) => {
            if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
            const related = event.relatedTarget as Element | null;
            // Shift-Tab can move from a row to the TV's own play control.
            // Keep the active channel mounted so that control stays enabled.
            if (related?.closest?.("[data-tv-video-control]")) return;
            onPreview(-1);
          }}
        >
          {content.items.map((work, index) => {
            const title = t(work.title, lang);
            return (
              <li
                key={work.id}
                className={cx(
                  "work-row",
                  zh && "is-zh",
                  index === activeIndex && "is-active"
                )}
                data-cursor="view"
                data-work-index={index}
                data-work-id={work.id}
                onMouseEnter={(event) => {
                  const works = event.currentTarget.closest(".works");
                  if (works && videoAtPoint(works, event.clientX, event.clientY)) {
                    return;
                  }
                  onPreview(index);
                }}
              >
                {/* The primary real control covers the row: the <ol>/<li> keep
                    their list semantics, the row is announced as a button, and
                    its name is the project title, not the year / credit line. */}
                <button
                  type="button"
                  className="work-row-hit"
                  aria-haspopup="dialog"
                  onFocus={() => onPreview(index)}
                  // A mouse press would focus with the browser's default
                  // scroll-into-view, which runs against ScrollSmoother's
                  // transformed content and can move the row between
                  // pointerdown and pointerup — the click then lands on the
                  // list instead of the row and the theater never opens. Focus
                  // it ourselves, without scrolling.
                  onMouseDown={(event) => {
                    if (event.button !== 0) return;

                    /*
                     * A press over the glass is delegated to the TV control,
                     * not a row selection. Focusing the row here would fire its
                     * onFocus preview and switch the channel out from under the
                     * glass click before it lands.
                     */
                    const works = event.currentTarget.closest(".works");
                    if (works && videoAtPoint(works, event.clientX, event.clientY)) {
                      event.preventDefault();
                      return;
                    }

                    event.preventDefault();
                    event.currentTarget.focus({ preventScroll: true });
                  }}
                  onClick={(event) => {
                    /*
                     * Keyboard-generated clicks have detail=0 and must keep
                     * their normal behavior: open the focused project. Only
                     * pointer clicks can be glass gestures.
                     */
                    if (event.detail > 0) {
                      const works = event.currentTarget.closest(".works");
                      const control = works
                        ? videoControlAtPoint(works, event.clientX, event.clientY)
                        : null;

                      if (works && control) {
                        event.preventDefault();
                        event.stopPropagation();

                        /*
                         * The semantic control is not a descendant of this
                         * row, so delegation cannot recurse into the row's
                         * theater-opening click handler.
                         */
                        control.click();
                        return;
                      }
                    }

                    onOpen(index);
                  }}
                >
                  <span className="sr-only">
                    {title}
                    {work.isPrivate ? (zh ? "，私有项目" : ", private project") : ""}
                  </span>
                </button>
                <span className="work-row-line" aria-hidden="true" />
                <span className="work-row-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span className="work-row-mask">
                  <WorkTitle text={title} />
                </span>
                <span className="work-row-meta">
                  <span className="work-row-mask"><span>{work.year}</span></span>
                  <span className="work-row-mask" aria-hidden="true"><span>/</span></span>
                  <span className="work-row-mask"><span>{t(work.credit, lang)}</span></span>
                  {work.isPrivate ? (
                    <>
                      <span className="work-row-mask" aria-hidden="true">
                        <span>/</span>
                      </span>
                      <span className="work-row-mask">
                        <span className="work-row-access">
                          {zh ? "私有项目" : "Private"}
                        </span>
                      </span>
                    </>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {/* The only spacer the set needs now: the exit runs over `#contact`'s
          own climb, so there is no second pinned gap to scroll through. */}
      <div className="tv-phone-spacer" aria-hidden="true" />
    </section>
  );
}

const MARQUEE_REPEAT = Array.from({ length: 4 }, (_, i) => i);

/** "MARQUEE MOON" -> "Marquee Moon" for the serif band; mixed-case or CJK copy is left as written. */
function softCase(text: string) {
  if (/[a-z]/.test(text) || !/[A-Z]/.test(text)) return text;
  return text.toLowerCase().replace(/(^|\s)(\S)/g, (_, space: string, char: string) => space + char.toUpperCase());
}

/**
 * The uploaded telephone model, optimised to a 2 MB GLB by
 * `scripts/optimize-booth-model.py` (the original 38 MB .gltf stays in the
 * repository as the source of truth). It replaces the cutout photo, which is
 * kept underneath as the pre-WebGL / no-WebGL state.
 */
const BOOTH_MODEL_SRC = asset("/gltfs/telephone.glb");

function ContactBooth({
  fallback,
  plateText,
  ringRef,
}: {
  fallback: string;
  plateText: string;
  ringRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="contact-booth" aria-hidden="true">
      <span className="contact-booth-shadow" />
      <div ref={ringRef} className="contact-booth-ring">
        <div className="contact-booth-float">
          {/* Drag rotates the model; the scroll timeline drives `.contact-booth`. */}
          <PhoneBoothModel src={BOOTH_MODEL_SRC} fallback={fallback} plateText={plateText} />
        </div>
      </div>
    </div>
  );
}

export const Capabilities = memo(function Capabilities({
  lang,
  content,
  works,
}: SectionProps<"capabilities"> & { works: PortfolioContent["works"]["items"] }) {
  const zh = lang === "zh";
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const workIds = new Set(works.map((work) => work.id));
  const items = content.items;
  const activeItem = items[activeIndex] ?? items[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onActive = (event: Event) => {
      const idx = (event as CustomEvent<number>).detail;
      if (typeof idx === "number" && idx >= 0 && idx < items.length) {
        setActiveIndex((current) => (current === idx ? current : idx));
      }
    };
    el.addEventListener("pf:cap-active", onActive);
    return () => el.removeEventListener("pf:cap-active", onActive);
  }, [items.length]);

  const hoverCapable = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const labels = zh
    ? { deliver: "典型交付", fit: "适用场景", boundary: "能力边界", stack: "常用工具", ref: "对应作品" }
    : { deliver: "Deliverables", fit: "Fits when", boundary: "Scope edge", stack: "Toolbelt", ref: "Work ref" };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="capabilities"
      data-active-cap={activeIndex}
      aria-label={t(content.heading, lang)}
    >
      <span className="cap-edge" aria-hidden="true" />
      <div className="cap-grain" aria-hidden="true" />
      <div className="cap-inner">
        <header className="cap-head">
          <p className={cx("cap-kicker", zh && "is-zh")}>{t(content.kicker, lang)}</p>
          <h2 className={cx("cap-title", zh && "is-zh")}>
            {zh ? (
              <>
                <span>{t(content.heading, lang)}</span>
                <span className="cap-title-dot" aria-hidden="true">.</span>
              </>
            ) : (
              <>
                <span>{content.headingDisplay}</span>{" "}
                <em className="cap-title-accent">{content.headingAccent}</em>
              </>
            )}
          </h2>
          <p className={cx("cap-lead", zh && "is-zh")}>{t(content.lead, lang)}</p>
        </header>

        <div className="cap-body">
          <aside className="cap-plate-col" aria-hidden="true">
            <div className="cap-plate-persp">
              <div className="cap-plate-frame">
                <span className="cap-crop cap-crop-tl" />
                <span className="cap-crop cap-crop-tr" />
                <span className="cap-crop cap-crop-bl" />
                <span className="cap-crop cap-crop-br" />
                <div className="cap-plate-meta">
                  <span>
                    PLATE {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                  </span>
                  <span className="cap-plate-live">
                    <i /> ON AIR
                  </span>
                </div>
                <CapabilityPlatesSvg activeIndex={activeIndex} />
                <p className="cap-plate-caption">
                  {activeItem?.plateCaption
                    ? t(activeItem.plateCaption, lang)
                    : `FIG.${String(activeIndex + 1).padStart(2, "0")}`}
                </p>
              </div>
            </div>
          </aside>

          <ol className="cap-list">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              const hasProof = Boolean(item.workId && workIds.has(item.workId));
              return (
                <li
                  key={item.id}
                  className={cx("cap-row", isActive && "is-active", zh && "is-zh")}
                  data-cap-index={index}
                  onMouseEnter={() => {
                    if (hoverCapable()) setActiveIndex(index);
                  }}
                  onFocus={() => setActiveIndex(index)}
                >
                  <div className="cap-row-top">
                    <span className="cap-row-index">№ {String(index + 1).padStart(2, "0")}</span>
                    <span className={cx("cap-row-sub", zh && "is-zh")}>{t(item.subtitle, lang)}</span>
                  </div>
                  <h3 className="cap-row-title">
                    <span className="cap-row-title-u">{t(item.title, lang)}</span>
                  </h3>
                  <p className={cx("cap-row-summary", zh && "is-zh")}>{t(item.summary, lang)}</p>

                  <dl className="cap-ledger">
                    {item.deliverables && item.deliverables.length > 0 ? (
                      <div className="cap-ledger-row">
                        <i className="cap-ledger-rule" aria-hidden="true" />
                        <dt className={cx(zh && "is-zh")}>{labels.deliver}</dt>
                        <dd>
                          <ul className="cap-deliver-list">
                            {item.deliverables.map((entry, entryIndex) => (
                              <li key={entryIndex} className={cx(zh && "is-zh")}>
                                {t(entry, lang)}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    ) : null}
                    {item.fit ? (
                      <div className="cap-ledger-row">
                        <i className="cap-ledger-rule" aria-hidden="true" />
                        <dt className={cx(zh && "is-zh")}>{labels.fit}</dt>
                        <dd className={cx(zh && "is-zh")}>{t(item.fit, lang)}</dd>
                      </div>
                    ) : null}
                    {item.boundary ? (
                      <div className="cap-ledger-row">
                        <i className="cap-ledger-rule" aria-hidden="true" />
                        <dt className={cx(zh && "is-zh")}>{labels.boundary}</dt>
                        <dd className={cx("cap-ledger-boundary", zh && "is-zh")}>
                          {t(item.boundary, lang)}
                        </dd>
                      </div>
                    ) : null}
                    <div className="cap-ledger-row">
                      <i className="cap-ledger-rule" aria-hidden="true" />
                      <dt className={cx(zh && "is-zh")}>{labels.stack}</dt>
                      <dd className="cap-ledger-stack">{item.stack.join(" / ")}</dd>
                    </div>
                  </dl>

                  {hasProof && item.workId ? (
                    <div className="cap-row-proof-wrap">
                      <Link
                        href={`/works/${item.workId}/`}
                        className={cx("cap-proof", zh && "is-zh")}
                        data-cursor="link"
                      >
                        <span>
                          {labels.ref} ↳ {t(item.proofLabel, lang)}
                        </span>
                        <span className="cap-proof-arrow" aria-hidden="true">
                          <ArrowIcon />
                        </span>
                      </Link>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
});

export const Method = memo(function Method({ lang, content }: SectionProps<"method">) {
  const zh = lang === "zh";
  const outLabel = zh ? "阶段产出" : "Deliverable";

  return (
    <section id="method" className="method" aria-label={t(content.heading, lang)}>
      <div className="method-velvet" aria-hidden="true" />
      <div className="method-spotlight" aria-hidden="true" />
      <div className="method-grain" aria-hidden="true" />
      <div className="method-veil" aria-hidden="true" />

      <div className="method-inner">
        <div className="method-slate-wrap">
          <div className="method-slate">
            <div className="method-clap-bar" aria-hidden="true" />
            <div className="method-slate-meta">
              <span>PROD. BRAINENO</span>
              <span>SCENE 04 · TAKE 01</span>
              <span className={cx("method-kicker", zh && "is-zh")}>{t(content.kicker, lang)}</span>
            </div>

            <header className="method-head">
              <h2 className={cx("method-title", zh && "is-zh")}>
                {zh ? (
                  <>
                    <span>{t(content.heading, lang)}</span>
                    <span className="method-title-dot" aria-hidden="true">.</span>
                  </>
                ) : (
                  <>
                    <span>{content.headingDisplay}</span>{" "}
                    <em className="method-title-accent">{content.headingAccent}</em>
                  </>
                )}
              </h2>
              <p className={cx("method-lead", zh && "is-zh")}>{t(content.lead, lang)}</p>
            </header>

            <dl className="method-specs">
              {content.specs.map((spec, index) => (
                <div key={index} className="method-spec-row">
                  <dt className={cx(zh && "is-zh")}>{t(spec.label, lang)}</dt>
                  <dd className={cx(zh && "is-zh")}>{t(spec.value, lang)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="method-principles-wrap">
          <div className="method-thread" aria-hidden="true">
            <i className="method-thread-fill" />
            <i className="method-thread-dot" />
          </div>
          <ol className="method-principles">
            {content.principles.map((item) => (
              <li key={item.index} className={cx("method-principle", zh && "is-zh")}>
                <span className="method-principle-index">
                  <i className="method-crimson-dot" aria-hidden="true" />
                  P/{item.index}
                </span>
                <h3 className="method-principle-title">
                  <Words text={t(item.title, lang)} />
                </h3>
                <p className="method-principle-body">{t(item.body, lang)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="method-cadence" data-active-step="0">
          <div className="method-cadence-in">
            <div className="method-cadence-top">
              <p className={cx("method-steps-label", zh && "is-zh")}>{t(content.stepsLabel, lang)}</p>
              <span className="method-take-no" aria-live="polite">
                TAKE 01/{String(content.steps.length).padStart(2, "0")}
              </span>
            </div>

            <div className="method-cadence-main">
              <div className="method-roll" aria-hidden="true">
                <div className="method-roll-strip">
                  {content.steps.map((step) => (
                    <span key={step.index}>{step.index}</span>
                  ))}
                </div>
              </div>

              <ol className="method-steps">
                {content.steps.map((step, index) => (
                  <li
                    key={step.index}
                    className={cx("method-step", index === 0 && "is-active", zh && "is-zh")}
                    data-step-index={index}
                  >
                    <div className="method-step-plate" aria-hidden="true">
                      <MethodStepPlate index={index} />
                    </div>
                    <div className="method-step-copy">
                      <span className="method-step-index">
                        SC.{step.index} / {String(content.steps.length).padStart(2, "0")}
                      </span>
                      <h3 className="method-step-title">{t(step.title, lang)}</h3>
                      <p className="method-step-detail">{t(step.detail, lang)}</p>
                      <span className="method-step-deliverable">
                        <em className={cx("method-step-deliverable-k", zh && "is-zh")}>{outLabel}</em>
                        <span>{t(step.deliverable, lang)}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="method-prog" aria-hidden="true">
              <div className="method-prog-track">
                <i className="method-prog-fill" />
              </div>
              <ol className="method-prog-ticks">
                {content.steps.map((step, index) => (
                  <li key={step.index} className={cx("method-prog-tick", index === 0 && "is-active")}>
                    <b>{step.index}</b>
                    <span className={cx(zh && "is-zh")}>{t(step.title, lang)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="method-dial" aria-hidden="true">
          <div className="method-dial-dot">
            <i />
            <i />
            <i />
          </div>
          <p className={cx("method-dial-title", zh && "is-zh")}>
            {zh ? "准备好聊聊你的项目了吗？" : "Ready to talk about your project?"}
          </p>
          <p className={cx("method-dial-sub", zh && "is-zh")}>
            {zh ? "继续向下，拨通电话亭" : "Scroll down to pick up the line"}
          </p>
        </div>
      </div>
    </section>
  );
});

function LocalClock() {
  const [clock, setClock] = useState("GMT+8");

  useEffect(() => {
    const format = () => {
      try {
        const value = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Shanghai",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setClock(`${value} GMT+8`);
      } catch {
        setClock("GMT+8");
      }
    };
    format();
    const timer = window.setInterval(format, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="contact-clock">{clock}</span>;
}

export const Contact = memo(function Contact({ lang, content }: SectionProps<"contact">) {
  const zh = lang === "zh";
  const ringRef = useRef<HTMLDivElement>(null);
  const triggerRing = () => {
    const el = ringRef.current;
    if (!el) return;
    el.classList.remove("is-ringing");
    void el.offsetWidth;
    el.classList.add("is-ringing");
  };
  const mailto = `mailto:${content.email}`;
  // `phone` doubles as a short contact handle: dial it when it holds digits,
  // otherwise link out to the profile configured in the credit block.
  const dialable = /\d{3}/.test(content.phone);
  const handleHref = dialable ? `tel:${content.phone.replace(/[^\d+]/g, "")}` : content.credit.url;
  const handleExternal = !dialable;
  const marquee = t(content.marquee, lang);
  // The call sign runs as two counter-scrolling bands behind the booth: every
  // line but the last in the grotesk, the last ("MARQUEE MOON") in the serif.
  // Booth and type share one size variable, so no JS measuring is needed.
  const lines = content.headlines.filter(Boolean);
  const bands = lines.length > 1 ? [lines.slice(0, -1).join(" "), softCase(lines[lines.length - 1])] : lines;

  return (
    <section id="contact" className="contact">
      <div className="contact-inner">
        <div className="contact-stage">
          <h2 className="sr-only">{lines.join(" ")}</h2>
          {/* Decorative repetition: hidden from the accessibility tree, the link
              borrows its name from the address it opens. */}
          <a href={mailto} className="contact-reel" data-cursor="link" aria-label={content.email}>
            {bands.map((band, row) => (
              <span key={row} className={`contact-reel-row contact-reel-row-${row + 1}`} aria-hidden="true">
                {[0, 1].map((track) => (
                  <span key={track} className="contact-reel-track">
                    {MARQUEE_REPEAT.map((i) => (
                      <span key={i} className="contact-reel-word">
                        {band}
                        <i className="contact-reel-dot" />
                      </span>
                    ))}
                  </span>
                ))}
              </span>
            ))}
          </a>
          <ContactBooth fallback={content.image.src} plateText={content.email} ringRef={ringRef} />
        </div>

        <div className="contact-cta">
          <div>
            <span className={cx("contact-cta-label", zh && "is-zh")}>{marquee}</span>
            <a
              href={mailto}
              className="contact-mail"
              data-cursor="link"
              onPointerEnter={triggerRing}
              onFocus={triggerRing}
            >
              <span className="contact-mail-mask">
                <span className="contact-mail-text">{content.email}</span>
              </span>
              <span className="contact-mail-arrow" aria-hidden="true">
                <span>
                  <ArrowIcon />
                </span>
              </span>
            </a>
          </div>
          <div className="contact-item">
            <span className={cx("contact-meta-label", zh && "is-zh")}>
              {dialable ? (zh ? "电话" : "Phone") : "GitHub"}
            </span>
            <a
              href={handleHref || "#contact"}
              className="contact-link contact-phone"
              data-cursor="link"
              {...(handleExternal ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <span>{content.phone}</span>
              {handleExternal ? (
                <span className="contact-arrow" aria-hidden="true">
                  <ArrowIcon />
                </span>
              ) : null}
            </a>
          </div>
        </div>

        <div className="contact-footer">
          <p className="contact-copyright">{content.copyright}</p>
          {content.availability ? (
            <p className={cx("contact-availability", zh && "is-zh")}>
              <span className="contact-avail-dot" aria-hidden="true" />
              <span>{t(content.availability, lang)}</span>
              <span aria-hidden="true">·</span>
              <LocalClock />
            </p>
          ) : null}
          {content.credit.name ? (
            <p className={cx("contact-credit", zh && "is-zh")}>
              {t(content.credit.prefix, lang)}{" "}
              <a href={content.credit.url} target="_blank" rel="noreferrer" className="contact-link contact-credit-link" data-cursor="link">
                <span>{content.credit.name}</span>
              </a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
});
