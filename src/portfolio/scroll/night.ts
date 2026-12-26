/**
 * Scroll choreography of the night sequence: tuning the band (Craft), following
 * the telephone line (Method) and switching on the booth (Contact).
 * Runs inside the page's gsap context, so tweens and triggers revert with it;
 * each stage returns a cleanup for what gsap does not own.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export const PINNED_QUERY = "(min-width: 1024px) and (min-height: 620px) and (orientation: landscape)";

type PinType = "fixed" | "transform";

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = gsap.utils.clamp(0, 1);

export function craftStage(scope: HTMLElement, reduce: boolean, pinType: PinType) {
  const section = scope.querySelector<HTMLElement>("#capabilities");
  const stage = section?.querySelector<HTMLElement>(".nb-stage");
  if (!section || !stage) return;
  const count = section.querySelectorAll(".cap-row").length;
  if (reduce || count < 2 || !window.matchMedia(PINNED_QUERY).matches) return;

  section.classList.add("is-pinned");
  const emit = (station: number) =>
    section.dispatchEvent(new CustomEvent("pf:craft-progress", { detail: station }));
  // Each station holds still for half of its share; the other half is tuning.
  const toStation = (progress: number) => {
    const raw = progress * (count - 1);
    const base = Math.min(count - 2, Math.floor(raw));
    return base + smooth(clamp01((raw - base - 0.25) / 0.5));
  };
  const trigger = ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: () => `+=${Math.round(window.innerHeight * (count - 1) * 0.85)}`,
    pin: true,
    pinType,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => emit(toStation(self.progress)),
    onRefresh: (self) => emit(toStation(self.progress)),
  });

  const onTune = (event: Event) => {
    const index = (event as CustomEvent<number>).detail;
    const y = trigger.start + ((trigger.end - trigger.start) * index) / (count - 1);
    window.scrollTo({ top: y, behavior: "smooth" });
  };
  section.addEventListener("pf:craft-tune", onTune);
  return () => {
    section.removeEventListener("pf:craft-tune", onTune);
    section.classList.remove("is-pinned");
  };
}

export function lineStage(scope: HTMLElement, desktop: boolean, reduce: boolean, pinType: PinType) {
  const section = scope.querySelector<HTMLElement>("#method");
  if (!section) return;
  const steps = gsap.utils.toArray<HTMLElement>(".method-step", section);
  const principles = gsap.utils.toArray<HTMLElement>(".method-principle", section);
  if (reduce) {
    steps.concat(principles).forEach((item) => item.classList.add("is-lit"));
    return;
  }

  principles.forEach((item) => {
    const words = item.querySelectorAll(".copy-word");
    gsap.fromTo(
      words,
      { opacity: 0.12 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.2,
        scrollTrigger: { trigger: item, start: "top 80%", end: "top 45%", scrub: true },
      }
    );
    ScrollTrigger.create({
      trigger: item,
      start: "top 68%",
      onEnter: () => item.classList.add("is-lit"),
      onLeaveBack: () => item.classList.remove("is-lit"),
    });
  });

  gsap.fromTo(
    ".ln-specs > div",
    { y: 40, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".ln-specs", start: "top 88%", once: true } }
  );

  const light = (step: HTMLElement, on: boolean) => {
    if (step.classList.contains("is-lit") === on) return;
    step.classList.toggle("is-lit", on);
    const strokes = step.querySelectorAll(".ep-d");
    if (on && strokes.length) {
      gsap.fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "expo.out", stagger: 0.04, overwrite: true });
    }
  };

  const cadence = section.querySelector<HTMLElement>(".method-cadence");
  const track = section.querySelector<HTMLElement>(".ln-track");
  const lit = section.querySelector<SVGPathElement>(".ln-cord-on");
  const pulse = section.querySelector<HTMLElement>(".ln-pulse");
  if (!cadence || !track || !lit || !pulse) return;

  if (!desktop || !window.matchMedia(PINNED_QUERY).matches) {
    steps.forEach((step) => {
      ScrollTrigger.create({ trigger: step, start: "top 72%", onEnter: () => light(step, true), onLeaveBack: () => light(step, false) });
    });
    return;
  }

  cadence.classList.add("is-pinned");
  const render = (progress: number) => {
    const width = track.scrollWidth;
    const view = document.documentElement.clientWidth;
    const centres = steps.map((step) => step.offsetLeft + step.offsetWidth / 2);
    const from = centres[0] - 40;
    const to = centres[centres.length - 1] + steps[0].offsetWidth * 0.2;
    const x = from + (to - from) * progress;
    const shift = gsap.utils.clamp(view - width, 0, view * 0.52 - x);
    track.style.transform = `translate3d(${shift.toFixed(1)}px,0,0)`;
    const angle = (x / 17) * Math.PI * 2;
    pulse.style.transform = `translate3d(${(x + Math.cos(angle) * 7.5).toFixed(1)}px,${(Math.sin(angle) * 10).toFixed(1)}px,0)`;
    lit.style.strokeDashoffset = String(1 - x / width);
    steps.forEach((step, i) => light(step, x >= centres[i] - 40));
  };

  const state = { p: 0 };
  const tween = gsap.to(state, {
    p: 1,
    ease: "none",
    onUpdate: () => render(state.p),
    scrollTrigger: {
      trigger: cadence,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.6)}`,
      pin: true,
      pinType,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onRefresh: () => render(state.p),
    },
  });
  const onBuilt = () => render(tween.progress());
  section.addEventListener("pf:line-built", onBuilt);
  render(0);

  return () => {
    section.removeEventListener("pf:line-built", onBuilt);
    cadence.classList.remove("is-pinned");
    track.style.removeProperty("transform");
    steps.concat(principles).forEach((item) => item.classList.remove("is-lit"));
  };
}

/**
 * The booth arrives dark: the cord's current reaches it, the street lamp
 * stutters on, the light finds the booth while it turns to face us, and then
 * the telephone starts ringing.
 */
export function boothArrival(scope: HTMLElement) {
  const contact = scope.querySelector<HTMLElement>("#contact");
  const booth = contact?.querySelector<HTMLElement>(".contact-booth");
  const canvas = contact?.querySelector<HTMLElement>(".contact-booth-canvas");
  if (!contact || !booth || !canvas) return;

  const turn = { a: -Math.PI * 2 };
  const vw = () => window.innerWidth;
  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: contact,
      start: "top 85%",
      end: "clamp(top top)",
      scrub: 0.7,
      invalidateOnRefresh: true,
      onUpdate: (self) => contact.classList.toggle("is-live", self.progress > 0.88),
      onRefresh: (self) => contact.classList.toggle("is-live", self.progress > 0.88),
    },
  });
  timeline
    .fromTo(".booth-cord-on", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.34 }, 0)
    .fromTo(booth, { y: () => window.innerHeight * 0.07, scale: 0.94, transformOrigin: "50% 100%" }, { y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 0)
    // Sodium lamp striking: two false starts before it holds.
    .fromTo(".booth-beam", { opacity: 0 }, { keyframes: { opacity: [0, 0.8, 0.05, 0.6, 0.1, 1] }, duration: 0.26 }, 0.34)
    .fromTo(booth, { "--lit": 0 }, { keyframes: { "--lit": [0, 0.55, 0.08, 0.45, 0.2, 1] }, duration: 0.36 }, 0.36)
    .fromTo(".booth-halo, .booth-pool, .booth-reflection", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.24 }, 0.58)
    .fromTo(turn, { a: -Math.PI * 2 }, { a: 0, duration: 0.82, ease: "power2.inOut", onUpdate: () => { canvas.dataset.turn = turn.a.toFixed(4); } }, 0.18)
    .fromTo(".contact-booth-shadow", { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 0.55)
    .fromTo(".contact-reel-row", { x: (i: number) => vw() * (i % 2 ? -0.22 : 0.22), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, 0.5);

  return () => {
    contact.classList.remove("is-live");
    delete canvas.dataset.turn;
  };
}
