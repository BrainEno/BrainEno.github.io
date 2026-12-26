"use client";

import { memo, useEffect, useRef, type CSSProperties } from "react";
import { t } from "../content/normalize";
import type { Language, PortfolioContent } from "../content/types";
import { coilPath } from "../night/coil";
import { cx } from "./cx";
import { MethodStepPlate } from "./EditorialPlates";
import { Words } from "./Words";

/**
 * "The line": one coiled telephone cord runs through the way of working, past
 * four street lamps, and ends in the booth of the next section.
 */
export const Method = memo(function Method({ lang, content }: { lang: Language; content: PortfolioContent["method"] }) {
  const zh = lang === "zh";
  const trackRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const total = content.steps.length;

  useEffect(() => {
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!track || !svg) return;
    const build = () => {
      const width = track.scrollWidth;
      const d = coilPath(width, 40);
      svg.setAttribute("width", String(width));
      svg.setAttribute("viewBox", `0 0 ${width} 80`);
      svg.querySelectorAll("path").forEach((path) => path.setAttribute("d", d));
      track.dispatchEvent(new CustomEvent("pf:line-built", { bubbles: true }));
    };
    const observer = new ResizeObserver(build);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="method" className="method" aria-label={t(content.heading, lang)}>
      <div className="method-veil" aria-hidden="true" />

      <div className="ln-intro">
        <header className="ln-head">
          <h2 className={cx("ln-title", zh && "is-zh")}>
            {zh ? t(content.heading, lang) : (
              <>
                {content.headingDisplay} <em>{content.headingAccent}</em>
              </>
            )}
          </h2>
          <p className={cx("ln-lead", zh && "is-zh")}>{t(content.lead, lang)}</p>
        </header>
        <dl className="ln-specs">
          {content.specs.map((spec, index) => (
            <div key={index} style={{ "--i": index } as CSSProperties}>
              <dt>{t(spec.label, lang)}</dt>
              <dd>{t(spec.value, lang)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ol className="ln-principles">
        {content.principles.map((item) => (
          <li key={item.index} className={cx("method-principle", zh && "is-zh")}>
            <span className="ln-num" aria-hidden="true">{item.index}</span>
            <div>
              <h3 className="method-principle-title">
                <Words text={t(item.title, lang)} />
              </h3>
              <p>{t(item.body, lang)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="method-cadence">
        <div className="ln-window">
          <p className={cx("ln-label", zh && "is-zh")}>{t(content.stepsLabel, lang)}</p>
          <div ref={trackRef} className="ln-track">
            <svg ref={svgRef} className="ln-cord" height="80" aria-hidden="true">
              <path className="ln-cord-off" />
              <path className="ln-cord-on" pathLength={1} />
            </svg>
            <span className="ln-pulse" aria-hidden="true" />
            <ol className="ln-steps">
              {content.steps.map((step, index) => (
                <li key={step.index} className={cx("method-step", zh && "is-zh")}>
                  <span className="ln-lamp" aria-hidden="true" />
                  <span className="ln-cone" aria-hidden="true" />
                  <div className="ln-plate" aria-hidden="true">
                    <MethodStepPlate index={index} />
                  </div>
                  <span className="ln-step-no">
                    {step.index}
                    <i> / {String(total).padStart(2, "0")}</i>
                  </span>
                  <h3>{t(step.title, lang)}</h3>
                  <p>{t(step.detail, lang)}</p>
                  <p className="ln-out">
                    <em>{zh ? "阶段产出" : "Deliverable"}</em>
                    {t(step.deliverable, lang)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="ln-outro">
        <p className={cx("ln-outro-title", zh && "is-zh")}>
          {zh ? "准备好聊聊你的项目了吗？" : "Ready to talk about your project?"}
        </p>
        <p className="ln-outro-sub">{zh ? "顺着这根线，拨通电话亭" : "Follow the cord to the booth"}</p>
      </div>
    </section>
  );
});
