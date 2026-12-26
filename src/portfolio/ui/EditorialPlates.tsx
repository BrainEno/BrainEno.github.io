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
