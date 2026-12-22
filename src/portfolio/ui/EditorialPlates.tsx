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

import { memo } from "react";

/** Every drawn stroke sets pathLength=1 so GSAP can animate stroke-dashoffset 1 -> 0 cleanly. */
const DRAW = { pathLength: 1 as const, className: "ep-d" };

/* ───────────────────────── Capabilities: 4 Specimen Plates ───────────────────────── */

function PlateMotion() {
  return (
    <g>
      <path {...DRAW} className="ep-d ep-ax" d="M40 360H360M40 360V40" />
      <path {...DRAW} className="ep-d ep-ax ep-thin" d="M40 200H360M200 40V360M40 40H360M360 40V360" />
      <path {...DRAW} className="ep-d ep-hot" d="M40 360C91 360 136 40 360 40" strokeWidth={2} />
      <path {...DRAW} d="M40 360L91 360M360 40L136 40" strokeDasharray="1" />
      <circle {...DRAW} cx="91" cy="360" r="6" />
      <circle {...DRAW} cx="136" cy="40" r="6" />
      <circle className="ep-ride" r="7" cx="0" cy="0" />
      <text x="48" y="30" className="ep-pt">1.0</text>
      <text x="326" y="382" className="ep-pt">t</text>
    </g>
  );
}

function PlateNative() {
  return (
    <g>
      <rect {...DRAW} x="125" y="40" width="150" height="320" rx="28" />
      <path {...DRAW} d="M172 62H228" strokeWidth={2} className="ep-d ep-hot" />
      <path {...DRAW} d="M155 118H245M155 140H215M155 162H235" />
      <rect {...DRAW} x="155" y="196" width="90" height="70" rx="8" />
      <path {...DRAW} d="M155 292H245M155 312H200" />
      <path {...DRAW} d="M178 344H222" />
      <circle {...DRAW} cx="325" cy="86" r="22" />
      <path className="ep-d ep-fill" d="M325 64A22 22 0 0 1 325 108Z" pathLength={1} />
      <path {...DRAW} d="M75 86H103M75 110H95" className="ep-d ep-ax" />
    </g>
  );
}

function PlateLocal() {
  return (
    <g>
      <path {...DRAW} d="M130 100V200M270 100V200" />
      <ellipse {...DRAW} cx="200" cy="100" rx="70" ry="22" />
      <path {...DRAW} d="M130 150A70 22 0 0 0 270 150" />
      <path {...DRAW} d="M130 200A70 22 0 0 0 270 200" className="ep-d ep-hot" strokeWidth={2} />
      <path {...DRAW} d="M200 232V288" strokeDasharray="1" />
      <circle {...DRAW} cx="200" cy="260" r="5" />
      <rect {...DRAW} x="120" y="288" width="160" height="70" rx="6" />
      <path {...DRAW} d="M96 372H304" />
      <path {...DRAW} className="ep-d ep-ax" d="M290 58C276 58 272 40 288 38C292 20 320 22 322 38C340 38 340 58 322 58Z" />
      <path {...DRAW} className="ep-d ep-ax" d="M278 70L334 26" />
    </g>
  );
}

function PlateSystem() {
  const ticks = [40, 80, 120, 160, 200, 240, 280, 320, 360];
  return (
    <g>
      {ticks.map((x) => (
        <path key={`v${x}`} {...DRAW} className="ep-d ep-ax ep-thin" d={`M${x} 40V360`} />
      ))}
      {ticks.map((y) => (
        <path key={`h${y}`} {...DRAW} className="ep-d ep-ax ep-thin" d={`M40 ${y}H360`} />
      ))}
      <rect {...DRAW} className="ep-d ep-hot" x="80" y="80" width="160" height="120" strokeWidth={2} />
      <rect {...DRAW} x="240" y="200" width="80" height="80" />
      <rect {...DRAW} x="120" y="240" width="80" height="40" />
      <text x="82" y="352" className="ep-pt ep-big">Aa</text>
      <text x="176" y="352" className="ep-pt ep-mid">Aa</text>
      <text x="234" y="352" className="ep-pt ep-sm">Aa</text>
    </g>
  );
}

const CAP_PLATES = [PlateMotion, PlateNative, PlateLocal, PlateSystem];

export const CapabilityPlatesSvg = memo(function CapabilityPlatesSvg({
  activeIndex,
}: {
  activeIndex: number;
}) {
  return (
    <svg viewBox="0 0 400 400" className="cap-plate-svg" role="img" aria-hidden="true">
      {CAP_PLATES.map((Plate, index) => (
        <g
          key={index}
          className={`cap-plate${index === activeIndex ? " is-on" : ""}`}
          data-plate-index={index}
        >
          <Plate />
        </g>
      ))}
    </svg>
  );
});

/* ───────────────────────── Method: 4 Editorial Workflow Plates ───────────────────────── */

/** 01 · Alignment: two perspectives converging inside a clear scope frame. */
function StepAlignment() {
  return (
    <g>
      <rect {...DRAW} className="ep-d ep-ax ep-thin" x="28" y="24" width="264" height="132" rx="4" />
      <path {...DRAW} className="ep-d ep-ax" d="M28 90H292M160 24V156" strokeDasharray="1" />
      <circle {...DRAW} cx="104" cy="90" r="44" />
      <circle {...DRAW} cx="216" cy="90" r="44" />
      <path {...DRAW} className="ep-d ep-hot" d="M160 56V124M126 90H194" strokeWidth={1.8} />
      <circle className="ep-dot" cx="160" cy="90" r="5" />
      <path {...DRAW} d="M40 38H52M40 38V50M280 38H268M280 38V50M40 142H52M40 142V130M280 142H268M280 142V130" />
      <text x="38" y="172" className="ep-pt">SCOPE</text>
      <text x="234" y="172" className="ep-pt">BOUNDARY</text>
    </g>
  );
}

/** 02 · Key Direction: 2-3 decisive screens linked by a motion curve. */
function StepDirection() {
  return (
    <g>
      <rect {...DRAW} className="ep-d ep-ax" x="28" y="42" width="76" height="104" rx="5" />
      <path {...DRAW} className="ep-d ep-ax ep-thin" d="M40 62H92M40 76H80M40 94H92" />
      <rect {...DRAW} className="ep-d ep-hot" x="122" y="26" width="84" height="120" rx="5" strokeWidth={1.8} />
      <path {...DRAW} d="M136 50H192M136 66H178" />
      <rect {...DRAW} x="136" y="82" width="56" height="44" rx="3" />
      <rect {...DRAW} className="ep-d ep-ax" x="224" y="48" width="68" height="98" rx="5" />
      <path {...DRAW} className="ep-d ep-ax ep-thin" d="M236 68H280M236 84H272" />
      <path {...DRAW} className="ep-d ep-hot" d="M66 136C106 136 122 106 164 106C206 106 226 126 258 126" strokeWidth={1.6} />
      <circle className="ep-dot" cx="164" cy="106" r="4.5" />
      <text x="38" y="172" className="ep-pt">2-3 KEYFRAMES</text>
      <text x="236" y="172" className="ep-pt">MOTION</text>
    </g>
  );
}

/** 03 · Focused Build: modular architecture blocks & clean signal flow. */
function StepBuild() {
  return (
    <g>
      <path {...DRAW} className="ep-d ep-ax ep-thin" d="M28 54H292M28 106H292M28 148H292" />
      <rect {...DRAW} x="36" y="34" width="64" height="40" rx="4" />
      <rect {...DRAW} x="128" y="34" width="64" height="40" rx="4" />
      <rect {...DRAW} x="220" y="34" width="64" height="40" rx="4" />
      <path {...DRAW} d="M68 74V106M160 74V106M252 74V106" />
      <rect {...DRAW} className="ep-d ep-hot" x="88" y="90" width="144" height="44" rx="5" strokeWidth={1.8} />
      <path {...DRAW} d="M106 112H184M202 112H214" />
      <circle className="ep-dot" cx="160" cy="112" r="4" />
      <path {...DRAW} className="ep-d ep-ax" d="M52 148H268" />
      <text x="38" y="172" className="ep-pt">BUILD · VERIFY</text>
      <text x="226" y="172" className="ep-pt">MILESTONE</text>
    </g>
  );
}

/** 04 · Refine & Ship: multi-device verification & crisp release mark. */
function StepShip() {
  return (
    <g>
      <rect {...DRAW} x="32" y="34" width="152" height="102" rx="6" />
      <path {...DRAW} className="ep-d ep-ax" d="M32 54H184M76 146H140M108 136V146" />
      <rect {...DRAW} x="206" y="54" width="76" height="92" rx="10" />
      <path {...DRAW} className="ep-d ep-ax" d="M230 66H258M226 134H262" />
      <path {...DRAW} className="ep-d ep-hot" d="M78 96L98 114L138 74" strokeWidth={2} />
      <circle className="ep-dot" cx="244" cy="100" r="4.5" />
      <path {...DRAW} className="ep-d ep-ax ep-thin" d="M184 96H206" />
      <text x="38" y="172" className="ep-pt">CROSS-DEVICE</text>
      <text x="242" y="172" className="ep-pt">SHIP</text>
    </g>
  );
}

const STEP_PLATES = [StepAlignment, StepDirection, StepBuild, StepShip];

export const MethodStepPlate = memo(function MethodStepPlate({
  index,
}: {
  index: number;
}) {
  const Plate = STEP_PLATES[index % STEP_PLATES.length];
  return (
    <svg viewBox="0 0 320 184" className="method-step-svg" role="img" aria-hidden="true">
      <Plate />
    </svg>
  );
});
