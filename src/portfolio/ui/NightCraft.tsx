"use client";

import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import { t } from "../content/normalize";
import type { Language, PortfolioContent } from "../content/types";
import { FIGURES, mountStipple, type StippleHandle } from "../night/stipple";
import { ArrowIcon } from "./Arrow";
import { cx } from "./cx";

type Props = {
  lang: Language;
  content: PortfolioContent["capabilities"];
  works: PortfolioContent["works"]["items"];
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const frequency = (station: number) => (89.1 + station * 5.8).toFixed(1);

/** Characters rise one by one; Latin words stay whole so lines break cleanly. */
function TunedTitle({ text }: { text: string }) {
  let at = 0;
  return (
    <>
      {(text.match(/\s+|[\u3400-\u9fff]|[^\s\u3400-\u9fff]+/g) ?? []).map((token, i) =>
        /^\s+$/.test(token) ? (
          " "
        ) : (
          <span key={i} className="nb-word" aria-hidden="true">
            {Array.from(token).map((char, j) => (
              <span key={j} style={{ transitionDelay: `${at++ * 22}ms` }}>
                {char}
              </span>
            ))}
          </span>
        )
      )}
    </>
  );
}

/** Per-channel figure for the stacked layout: tunes itself in out of static. */
function ChannelFigure({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let handle: StippleHandle | null = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !handle) {
          handle = mountStipple(canvas, [null, FIGURES[index % FIGURES.length]], {
            count: 3200,
            reduced: reducedMotion(),
          });
        }
        handle?.set(entry.intersectionRatio > 0.35 || reducedMotion() ? 1 : 0);
      },
      { threshold: [0, 0.4] }
    );
    io.observe(canvas);
    return () => {
      io.disconnect();
      handle?.dispose();
    };
  }, [index]);
  return <canvas ref={ref} className="nb-row-figure" aria-hidden="true" />;
}

/**
 * "Night band": the television has just been climbed through, so the four
 * capabilities are stations on its dial. Pinned on large screens (scrolling
 * turns the tuner), a plain stacked list everywhere else.
 */
export const Capabilities = memo(function Capabilities({ lang, content, works }: Props) {
  const zh = lang === "zh";
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const freqRef = useRef<HTMLSpanElement>(null);
  const items = content.items;
  const workIds = new Set(works.map((work) => work.id));

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const handle = mountStipple(canvas, FIGURES, {
      count: window.innerWidth < 1400 ? 6000 : 8000,
      reduced: reducedMotion(),
    });
    // The serif used by figure 04 may still be loading on first paint.
    const onProgress = (event: Event) => {
      const station = (event as CustomEvent<number>).detail;
      handle.set(station);
      setActive(Math.round(station));
      section.style.setProperty("--station", station.toFixed(3));
      // Distance from the nearest station = how much static is on the air.
      section.style.setProperty("--noise", (Math.abs(station - Math.round(station)) * 2).toFixed(3));
      if (freqRef.current) freqRef.current.textContent = frequency(station);
    };
    section.addEventListener("pf:craft-progress", onProgress);
    return () => {
      section.removeEventListener("pf:craft-progress", onProgress);
      handle.dispose();
    };
  }, []);

  const tune = (index: number) =>
    sectionRef.current?.dispatchEvent(new CustomEvent("pf:craft-tune", { detail: index }));

  const labels = zh
    ? { deliver: "典型交付", fit: "适用场景", boundary: "能力边界", stack: "常用工具", band: "夜间频段" }
    : { deliver: "Deliverables", fit: "Fits when", boundary: "Scope edge", stack: "Toolbelt", band: "Night band" };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="capabilities"
      data-active-cap={active}
      aria-label={t(content.heading, lang)}
    >
      <div className="cap-inner">
        <div className="nb-stage">
          <header className="nb-head">
            <h2 className={cx("nb-title", zh && "is-zh")}>
              {zh ? t(content.heading, lang) : (
                <>
                  {content.headingDisplay} <em>{content.headingAccent}</em>
                </>
              )}
            </h2>
            <p className={cx("nb-lead", zh && "is-zh")}>{t(content.lead, lang)}</p>
          </header>

          <div className="nb-screen" aria-hidden="true">
            <canvas ref={canvasRef} className="nb-canvas" />
            <span className="nb-ghost">{String(active + 1).padStart(2, "0")}</span>
            <p className="nb-readout">
              <span className="nb-on" />
              FM <span ref={freqRef}>{frequency(0)}</span> MHz
            </p>
          </div>

          <ol className="nb-list">
            {items.map((item, index) => (
              <li
                key={item.id}
                className={cx("cap-row", index === active && "is-active", zh && "is-zh")}
                data-cap-index={index}
              >
                <ChannelFigure index={index} />
                <p className="nb-sub nb-in">
                  <span>CH {String(index + 1).padStart(2, "0")}</span>
                  {t(item.subtitle, lang)}
                </p>
                <h3 className="nb-name" aria-label={t(item.title, lang)}>
                  <TunedTitle text={t(item.title, lang)} />
                </h3>
                <p className="nb-summary nb-in">{t(item.summary, lang)}</p>
                <dl className="nb-ledger">
                  {item.deliverables?.length ? (
                    <div className="nb-in nb-deliver">
                      <dt>{labels.deliver}</dt>
                      <dd>
                        <ul>
                          {item.deliverables.map((entry, i) => (
                            <li key={i}>{t(entry, lang)}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ) : null}
                  {item.fit ? (
                    <div className="nb-in">
                      <dt>{labels.fit}</dt>
                      <dd>{t(item.fit, lang)}</dd>
                    </div>
                  ) : null}
                  {item.boundary ? (
                    <div className="nb-in">
                      <dt>{labels.boundary}</dt>
                      <dd className="nb-dim">{t(item.boundary, lang)}</dd>
                    </div>
                  ) : null}
                </dl>
                <ul className="nb-stack nb-in" aria-label={labels.stack}>
                  {item.stack.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                {item.workId && workIds.has(item.workId) ? (
                  <Link href={`/works/${item.workId}/`} className="nb-proof nb-in" data-cursor="link">
                    <span>{item.proofLabel ? t(item.proofLabel, lang) : item.workId}</span>
                    <ArrowIcon />
                  </Link>
                ) : null}
              </li>
            ))}
          </ol>

          <nav className="nb-dial" aria-label={labels.band}>
            <div className="nb-scale" aria-hidden="true" />
            <span className="nb-needle" aria-hidden="true" />
            {items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={cx("nb-station", index === active && "is-active")}
                aria-current={index === active || undefined}
                onClick={() => tune(index)}
                data-cursor="link"
              >
                <b>{frequency(index)}</b>
                <span>{t(item.title, lang)}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
});
