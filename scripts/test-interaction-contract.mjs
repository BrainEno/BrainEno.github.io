#!/usr/bin/env node
import assert from "node:assert/strict";
import test from "node:test";
import { motionPolicy } from "../src/portfolio/scroll/motion-policy.ts";
import { boothSpinRate, shouldPauseBooth } from "../src/portfolio/three/booth-visibility.ts";
import {
  channelKey,
  containsPoint,
  createMobileChannelController,
  createTransitionEpoch,
  dominantRowIndexForBand,
  guideRowVisibility,
  nearestRowIndex,
  ownsPlaybackResult,
  videoControlCopy,
} from "../src/portfolio/ui/tv-transition.ts";

const policyFlags = [
  "scrollTransforms",
  "sectionPins",
  "channelEffects",
  "autoplayPreview",
  "theaterCamera",
  "ambientLoops",
];

test("full-motion policy keeps the authored presentation", () => {
  const policy = motionPolicy(false);
  assert.equal(policy.smoothScroll, 1.1);
  for (const key of policyFlags) assert.equal(policy[key], true, `${key} should be enabled`);
});

test("reduced-motion policy disables every automatic movement channel", () => {
  const policy = motionPolicy(true);
  assert.equal(policy.smoothScroll, 0);
  for (const key of policyFlags) assert.equal(policy[key], false, `${key} should be disabled`);
  assert.equal(Object.isFrozen(policy), true, "a matchMedia context cannot mutate its policy");
});

test("policy instances are stable immutable mode values", () => {
  assert.equal(motionPolicy(true), motionPolicy(true));
  assert.equal(motionPolicy(false), motionPolicy(false));
  assert.notEqual(motionPolicy(true), motionPolicy(false));
  assert.throws(() => {
    motionPolicy(true).sectionPins = true;
  }, TypeError);
});

test("telephone booth renders only while both viewport and document are visible", () => {
  assert.equal(shouldPauseBooth(false, false), true);
  assert.equal(shouldPauseBooth(false, true), true);
  assert.equal(shouldPauseBooth(true, false), true);
  assert.equal(shouldPauseBooth(true, true), false);
});

test("telephone booth idle rotation follows live reduced-motion policy", () => {
  assert.equal(boothSpinRate(true, 0.16), 0);
  assert.equal(boothSpinRate(false, 0.16), 0.16);
  assert.equal(boothSpinRate(false, 0), 0);
});

test("rapid A → B → A retuning only permits the final A callback", () => {
  const epoch = createTransitionEpoch();
  const committed = [];
  const commit = (token, id) => {
    if (epoch.isCurrent(token)) committed.push(id);
  };

  const firstA = epoch.next();
  const pendingB = epoch.next();
  const finalA = epoch.next();
  commit(pendingB, "B (stale delayed commit)");
  commit(firstA, "A (stale entrance commit)");
  commit(finalA, "A (latest request)");

  assert.deepEqual(committed, ["A (latest request)"]);
});

test("rapid A → B → C retuning rejects both obsolete channels", () => {
  const epoch = createTransitionEpoch();
  const committed = [];
  const commit = (token, id) => {
    if (epoch.isCurrent(token)) committed.push(id);
  };
  const a = epoch.next();
  const b = epoch.next();
  const c = epoch.next();
  commit(a, "A");
  commit(b, "B");
  commit(c, "C");
  assert.deepEqual(committed, ["C"]);
});

test("an unmount invalidates callbacks even if their promises resolve later", () => {
  const epoch = createTransitionEpoch();
  const token = epoch.next();
  epoch.invalidate();
  assert.equal(epoch.isCurrent(token), false);
  assert.equal(epoch.current(), token + 1);
});

test("beginning a new request always advances the generation", () => {
  const epoch = createTransitionEpoch();
  const one = epoch.next();
  const two = epoch.next();
  const three = epoch.next();
  assert.ok(one < two && two < three);
  assert.equal(epoch.isCurrent(three), true);
});

test("channel keys distinguish idle, active and changed work", () => {
  assert.equal(channelKey(null, false), channelKey(null, false));
  assert.notEqual(channelKey(null, false), channelKey("a", true));
  assert.notEqual(channelKey("a", true), channelKey("b", true));
  assert.notEqual(channelKey("a", true), channelKey("a", false));
});

test("CRT hit testing includes top/left and excludes bezel bottom/right", () => {
  const bounds = { left: 10, top: 20, right: 110, bottom: 70 };
  assert.equal(containsPoint(bounds, 10, 20), true);
  assert.equal(containsPoint(bounds, 109.99, 69.99), true);
  assert.equal(containsPoint(bounds, 110, 40), false);
  assert.equal(containsPoint(bounds, 40, 70), false);
  assert.equal(containsPoint(bounds, 9.99, 40), false);
  assert.equal(containsPoint(bounds, 40, 19.99), false);
});

test("CRT hit testing rejects non-finite pointer coordinates", () => {
  const bounds = { left: 0, top: 0, right: 100, bottom: 100 };
  assert.equal(containsPoint(bounds, Number.NaN, 50), false);
  assert.equal(containsPoint(bounds, 50, Number.NaN), false);
  assert.equal(containsPoint(bounds, Number.POSITIVE_INFINITY, 50), false);
  assert.equal(containsPoint(bounds, 50, Number.NEGATIVE_INFINITY), false);
});

test("English playback copy names the project and the current action", () => {
  assert.deepEqual(videoControlCopy("en", "paused", "Demo Film"), {
    label: "Play Demo Film video",
    announcement: "Demo Film, paused",
  });
  assert.deepEqual(videoControlCopy("en", "playing", "Demo Film"), {
    label: "Pause Demo Film video",
    announcement: "Demo Film, playing",
  });
});

test("Chinese playback copy names the project and the current action", () => {
  assert.deepEqual(videoControlCopy("zh", "paused", "演示影片"), {
    label: "播放演示影片视频",
    announcement: "演示影片，已暂停",
  });
  assert.deepEqual(videoControlCopy("zh", "playing", "演示影片"), {
    label: "暂停演示影片视频",
    announcement: "演示影片，正在播放",
  });
});

test("blocked autoplay asks for an explicit keyboard or pointer action", () => {
  const english = videoControlCopy("en", "blocked", "Demo Film");
  const chinese = videoControlCopy("zh", "blocked", "演示影片");
  assert.match(english.announcement, /Enter or Space/);
  assert.match(chinese.announcement, /Enter 或空格键/);
  assert.match(english.label, /Play Demo Film/);
  assert.match(chinese.label, /播放演示影片/);
});

test("unavailable video reports the still-image fallback", () => {
  const english = videoControlCopy("en", "unavailable", "Demo Film");
  const chinese = videoControlCopy("zh", "unavailable", "演示影片");
  assert.match(english.label, /unavailable/);
  assert.match(english.announcement, /still preview/);
  assert.match(chinese.label, /暂不可用/);
  assert.match(chinese.announcement, /静态预览/);
});

test("a stale play promise cannot publish its previous channel state", async () => {
  const epoch = createTransitionEpoch();
  const first = epoch.next();
  let resolvePlay;
  const oldPlay = new Promise((resolve) => {
    resolvePlay = resolve;
  });
  const state = { channel: "A", playing: false };
  const guardedPlay = oldPlay.then(() => {
    if (!epoch.isCurrent(first)) return;
    state.playing = true;
  });

  state.channel = "B";
  epoch.next();
  resolvePlay();
  await guardedPlay;
  assert.deepEqual(state, { channel: "B", playing: false });
});

test("latest play result may update state while its channel remains current", async () => {
  const epoch = createTransitionEpoch();
  const token = epoch.next();
  let resolvePlay;
  const play = new Promise((resolve) => {
    resolvePlay = resolve;
  });
  const state = { playing: false };
  const guarded = play.then(() => {
    if (epoch.isCurrent(token)) state.playing = true;
  });
  resolvePlay();
  await guarded;
  assert.deepEqual(state, { playing: true });
});

test("a late play promise is invalidated by either a retune or a later pause", () => {
  const channels = createTransitionEpoch();
  const playback = createTransitionEpoch();
  const channelToken = channels.next();
  const playToken = playback.next();
  assert.equal(ownsPlaybackResult(channels, channelToken, playback, playToken), true);

  playback.next();
  assert.equal(ownsPlaybackResult(channels, channelToken, playback, playToken), false);

  const latestChannel = channels.next();
  const latestPlay = playback.next();
  assert.equal(ownsPlaybackResult(channels, latestChannel, playback, latestPlay), true);
  channels.next();
  assert.equal(ownsPlaybackResult(channels, latestChannel, playback, latestPlay), false);
});

test("nearestRowIndex picks the row center closest to the tuner line", () => {
  const rows = [
    { top: 100, bottom: 180 },
    { top: 180, bottom: 260 },
    { top: 260, bottom: 340 },
  ];
  assert.equal(nearestRowIndex(140, rows), 0);
  assert.equal(nearestRowIndex(218, rows), 1);
  assert.equal(nearestRowIndex(295, rows), 2);
  assert.equal(nearestRowIndex(20, rows), -1);
  assert.equal(nearestRowIndex(420, rows), -1);
  assert.equal(nearestRowIndex(200, []), -1);
  assert.equal(nearestRowIndex(Number.NaN, rows), -1);
});

test("dominantRowIndexForBand selects the row occupying the largest share of the TV screen", () => {
  const screen = { top: 550, bottom: 650 };
  const rows = [
    { top: 430, bottom: 525 }, // above TV screen
    { top: 525, bottom: 640 }, // covers 90px of TV screen
    { top: 640, bottom: 740 }, // covers 10px of TV screen
  ];
  assert.equal(dominantRowIndexForBand(screen, rows), 1);

  // When row 2 moves up to occupy more of the screen than row 1, row 2 wins.
  const scrolled = [
    { top: 340, bottom: 435 },
    { top: 435, bottom: 570 }, // covers 20px
    { top: 570, bottom: 670 }, // covers 80px
  ];
  assert.equal(dominantRowIndexForBand(screen, scrolled), 2);

  // Equal overlap breaks toward the row whose center is closer to the screen center.
  const tie = [
    { top: 500, bottom: 600 }, // overlap 50, center 550 (dist 50)
    { top: 600, bottom: 650 }, // overlap 50, center 625 (dist 25)
  ];
  assert.equal(dominantRowIndexForBand(screen, tie), 1);

  // No overlap returns -1.
  assert.equal(dominantRowIndexForBand(screen, [{ top: 100, bottom: 200 }]), -1);
  assert.equal(dominantRowIndexForBand(screen, []), -1);
  assert.equal(dominantRowIndexForBand({ top: 650, bottom: 550 }, rows), -1);
});

test("guideRowVisibility fades rows smoothly and disables taps above the TV cutoff", () => {
  const hidden = guideRowVisibility({ top: 100, bottom: 200 }, 240, 56);
  assert.deepEqual(hidden, { opacity: 0, interactive: false });

  const mid = guideRowVisibility({ top: 230, bottom: 276 }, 240, 56);
  assert.ok(mid.opacity > 0 && mid.opacity < 1);
  assert.equal(mid.interactive, true);

  const faint = guideRowVisibility({ top: 190, bottom: 258 }, 240, 56);
  assert.ok(faint.opacity > 0 && faint.opacity < 0.35);
  assert.equal(faint.interactive, false);

  const visible = guideRowVisibility({ top: 320, bottom: 400 }, 240, 56);
  assert.deepEqual(visible, { opacity: 1, interactive: true });
});

test("mobile channel controller updates targets immediately and locks only the settled index", () => {
  let nextId = 1;
  const timers = new Map();
  const host = {
    setTimeout(cb) {
      const id = nextId++;
      timers.set(id, cb);
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  };
  const targets = [];
  const locks = [];
  const controller = createMobileChannelController(
    {
      onTarget: (index) => targets.push(index),
      onLock: (index) => locks.push(index),
    },
    95,
    host
  );

  controller.update(0);
  controller.update(1);
  controller.update(2);
  controller.update(3);
  assert.deepEqual(targets, [0, 1, 2, 3]);
  assert.deepEqual(locks, []);
  assert.equal(timers.size, 1);

  for (const cb of [...timers.values()]) cb();
  timers.clear();
  assert.deepEqual(locks, [3]);

  controller.lockNow(5);
  assert.deepEqual(targets, [0, 1, 2, 3, 5]);
  assert.deepEqual(locks, [3, 5]);

  controller.update(-1);
  assert.deepEqual(targets, [0, 1, 2, 3, 5, -1]);
  assert.deepEqual(locks, [3, 5, -1]);

  controller.update(2);
  controller.dispose();
  assert.equal(timers.size, 0);
  controller.update(4);
  assert.deepEqual(targets, [0, 1, 2, 3, 5, -1, 2]);
});
