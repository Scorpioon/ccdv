/* A3 (OPERATOR): one gesture, one rise. On a desktop scene page the window
   never rests between two modules: a wheel gesture, Space / Page / arrow key
   plays one eased scroll (STEP_S) to the next stop, and the rest of that
   gesture (trackpad momentum) is swallowed. Replaces the CSS snap (PIN-T1
   proximity, then A2 mandatory), which either left the page half-way or
   jumped at once.

   Stops: the page top, the page end (footer) and every element matching
   `stopSelector` (the in-flow markers, `.pin-snap`, and second scenes).
   Between stop i and stop i + 1 the last screen is the rise; anything before
   it is a free range (a module taller than the screen), paged one screen per
   move until the module's end shows. Rest points are therefore a stop, the end
   of its free range and the screens between. A3.1: the wheel never scrolls
   the page natively — native scrolling (Chrome eases it over ~150 ms) raced
   the step and the settle, and positions jumped.

   Left native: Ctrl + wheel (zoom), sideways wheels, a wheel over an inner
   area that can still scroll, keys in a form field, and a page that is
   fading out. A scroll that ends between two rest points by other means
   (scrollbar, focus, restored offset) glides to the nearer one. Reduced
   motion: the same steps, instant.

   R9 M10 (OPERATOR, one screen per swipe): below 1024px on a touch screen, a
   page that carries the `.page-snap` marker and passes `phoneStops` is paged
   by touch instead (the document is not locked; Home, Work and Contact stay
   native). A vertical swipe of at least SWIPE_PX that begins at a step's edge
   eases the window to the next or previous stop (R10 M2: at the desktop
   step's pace, was MOTION.long); sideways
   swipes, swipes that scroll an inner area (or begin while one still coasts)
   and swipes inside a step taller than the screen are native. Page moves are
   locked out while one runs. The wheel and key paths above are desktop only.

   N4 P-K C: a step takes STEP_S for up to one screen and scales with the
   distance beyond that, capped at STEP_MAX_S (the Products cover rise, about
   1.67 screens, takes about 1.17 s).

   R10 M2 (R10-D1, OPERATOR): every page move, desktop and phone, takes the
   CC.OS deck pace (MOTION.deck) for up to one screen, scaled as above beyond
   it. A partial step (less than PARTIAL of a screen: the cover's rise into
   the first module, the last module's to the footer) keeps that full time on
   the softer EASE.soft, so it no longer reads as a jump. */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { MOTION, easeOut, easeSoft } from "./tokens";

const DESKTOP = "(min-width: 1024px)";
const PHONE = "(max-width: 1023.98px) and (pointer: coarse)"; // R9 M10: touch paging
const PARTIAL = 0.9; // R10 M2: a move shorter than this share of the screen is a partial step
const SWIPE_PX = MOTION.swipe; // R9 M10: the CcosDeck threshold (64)
const SLOP_PX = 6; // R9 M10: finger travel before a gesture's axis is read
const COAST_MS = 120; // R9 M10: as CcosDeck: an inner area that scrolled this long before the touch is still coasting
const STEP_S = MOTION.deck / 1000; // R10 M2 (R10-D1): the deck pace (N6 R2 MOTION.step, also 1 s; was MOTION.long)
const STEP_MAX_S = MOTION.stepMax / 1000; // N4 P-K C: a long rise (Products cover, ≈1.67 screens → ≈1.7 s at this pace) is scaled up to this
const WHEEL_STEP = MOTION.wheelStep; // N6 R2: wheel px accumulated in one gesture before a step starts
const QUIET_MS = 180; // wheel silence that ends a gesture
const SETTLE_MS = 150; // scroll silence before a stray offset is settled
const EDGE = 2; // px tolerance on a rest point

/* R9 M1 (OPERATOR): every step uses the house ease-out (EASE.out, the CSS
   --ease-out), replacing the N6 R2 ease-in-out quad. R10 M2: a partial step
   uses EASE.soft instead (see go). */

type Segment = { start: number; end: number; next: number | null };

function scrollsInside(target: EventTarget | null, deltaY: number, root: HTMLElement) {
  let el = target instanceof Element ? target : null;
  while (el && el !== root && el !== document.body) {
    if (el instanceof HTMLElement && el.scrollHeight > el.clientHeight + 1) {
      const { overflowY } = getComputedStyle(el);
      if (overflowY === "auto" || overflowY === "scroll") {
        if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
        if (deltaY < 0 && el.scrollTop > 0) return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/* A10 (OPERATOR; was A6.1's `onArrive`, told on landing): `onStep` is told when
   a step BEGINS, with its direction and duration (0 under reduced motion), so
   Products can move its cube during the scroll. R8 M6 (OPERATOR): it also gets
   `to`, the step's target scrollY, so a listener can decide from where the step
   ends (Products' cube pose) instead of following the eased scroll.
   R9 M10: `phoneStops` (a selector) lists the elements whose tops are the
   page's stops on a touch screen below 1024px; without it, or without the
   `.page-snap` marker on the root, phones stay native. `onStep` is desktop only. */
export function useStepScroll(
  rootRef: RefObject<HTMLElement | null>,
  stopSelector: string | null,
  reduced: boolean,
  {
    onStep,
    phoneStops = null,
  }: { onStep?: (direction: 1 | -1, durationMs: number, to: number) => void; phoneStops?: string | null } = {},
) {
  const stepRef = useRef(onStep);
  stepRef.current = onStep;
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const desktop = window.matchMedia(DESKTOP);
    let frame = 0;
    let animating = false;
    let swallow = false;
    let lastWheel = 0;
    let wheelSum = 0;
    let pointerDown = false;
    let settleTimer = 0;

    const active = () =>
      desktop.matches && !document.querySelector(".site-stage > [data-motion-pop-id]") && root.isConnected;

    const segments = (): Segment[] => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const points = [0, max];
      if (stopSelector) {
        root.querySelectorAll<HTMLElement>(stopSelector).forEach((el) => {
          points.push(el.getBoundingClientRect().top + window.scrollY);
        });
      }
      const stops = [...new Set(points.map((p) => Math.round(Math.min(max, Math.max(0, p)))))].sort((a, b) => a - b);
      return stops.map((start, i) => {
        const next = i + 1 < stops.length ? stops[i + 1] : null;
        if (next === null) return { start, end: start, next };
        return { start, end: Math.max(start, next - window.innerHeight), next };
      });
    };

    const segmentAt = (list: Segment[], y: number) => {
      let found = list[0];
      for (const seg of list) if (seg.start <= y + EDGE) found = seg;
      return found;
    };

    /* the next rest point from `y` in direction `dir` (null: nowhere to go).
       A3.1: a free range is paged one screen per move, never left to the
       browser, so no native wheel scroll can race the step. */
    const target = (y: number, dir: number): number | null => {
      const list = segments();
      const seg = segmentAt(list, y);
      if (!seg) return null;
      const screen = window.innerHeight;
      if (dir > 0) {
        if (y < seg.end - EDGE) return Math.min(y + screen, seg.end);
        return seg.next;
      }
      if (y > seg.end + EDGE) return seg.end; // inside a rise: back to the module's end
      if (y > seg.start + EDGE) return Math.max(y - screen, seg.start);
      const index = list.indexOf(seg);
      return index > 0 ? list[index - 1].end : null;
    };

    const cancel = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      animating = false;
    };

    /* `phone`: R9 M10, no `onStep` (the desktop cube); R10 M2: paced as the desktop */
    const go = (to: number, phone = false) => {
      cancel();
      const from = window.scrollY;
      const distance = to - from;
      if (Math.abs(distance) < 1) return;
      const direction = distance > 0 ? 1 : -1;
      if (reduced) {
        window.scrollTo({ top: to, behavior: "instant" });
        if (!phone) stepRef.current?.(direction, 0, to);
        return;
      }
      /* N4 P-K C: the duration follows the distance (a rise of more than one
         screen takes longer, so its speed stays near a one-screen step's).
         R10 M2: a partial or one-screen step takes STEP_S on every width; a
         partial one eases softly */
      const screens = Math.abs(distance) / window.innerHeight;
      const seconds = Math.min(STEP_MAX_S, STEP_S * Math.max(1, screens));
      const ease = screens < PARTIAL ? easeSoft : easeOut;
      if (!phone) stepRef.current?.(direction, seconds * 1000, to);
      animating = true;
      const begin = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - begin) / (seconds * 1000));
        window.scrollTo({ top: from + distance * ease(t), behavior: "instant" });
        if (t < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          frame = 0;
          animating = false;
        }
      };
      frame = requestAnimationFrame(tick);
    };

    const onWheel = (event: WheelEvent) => {
      if (!active() || event.ctrlKey) return;
      if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const now = performance.now();
      const quiet = now - lastWheel > QUIET_MS;
      lastWheel = now;
      if (scrollsInside(event.target, event.deltaY, root)) return;
      /* A3.1: from here on the page never scrolls natively under the wheel */
      event.preventDefault();
      if (animating || (swallow && !quiet)) return;
      /* N6 R2: a step needs WHEEL_STEP px in one direction within the gesture
         (a single light trackpad touch does not move the page) */
      const px = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (quiet || Math.sign(px) !== Math.sign(wheelSum)) wheelSum = 0;
      wheelSum += px;
      if (Math.abs(wheelSum) < WHEEL_STEP) return;
      wheelSum = 0;
      swallow = true;
      const to = target(window.scrollY, Math.sign(px));
      if (to !== null) go(to);
    };

    const onKey = (event: KeyboardEvent) => {
      if (!active() || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const el = event.target instanceof Element ? event.target : null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      let dir = 0;
      switch (event.key) {
        case "ArrowDown":
        case "PageDown":
          dir = 1;
          break;
        case "ArrowUp":
        case "PageUp":
          dir = -1;
          break;
        case " ":
          if (el?.closest("button, a, summary, [role='button']")) return;
          dir = event.shiftKey ? -1 : 1;
          break;
        case "Home":
          event.preventDefault();
          go(0);
          return;
        case "End":
          event.preventDefault();
          go(Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
          return;
        default:
          return;
      }
      if (scrollsInside(el, dir, root)) return;
      event.preventDefault();
      if (animating) return;
      const to = target(window.scrollY, dir);
      if (to !== null) go(to);
    };

    /* a stray offset (scrollbar, focus, restored scroll) settles on the nearer rest point */
    const settle = () => {
      settleTimer = 0;
      if (animating || pointerDown) return;
      if (!active()) {
        if (desktop.matches) settleTimer = window.setTimeout(settle, SETTLE_MS);
        return;
      }
      const y = window.scrollY;
      const seg = segmentAt(segments(), y);
      if (!seg || seg.next === null || y <= seg.end + EDGE || y >= seg.next - EDGE) return;
      go(y - seg.end < seg.next - y ? seg.end : seg.next);
    };
    const onScroll = () => {
      if (animating) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, SETTLE_MS);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerDown = true;
      cancel();
    };
    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      onScroll();
    };

    /* ---- R9 M10: phone paging (touch, < 1024px, .page-snap pages) ----------
       One gesture is read from touchstart to touchend, as CcosDeck reads its
       swipe. At the first touchmove past SLOP_PX the gesture is either left to
       the browser ("native": sideways, an inner area that scrolls further or
       still coasts, a step taller than the screen with more to show, nowhere
       to go, or a move that can no longer be cancelled) or "armed": from then
       on touchmove is cancelled, so the document does not scroll under the
       finger, and touchend (>= SWIPE_PX, same direction) eases to the next or
       previous stop. A touch that lands while a move runs is "locked": it is
       cancelled and does nothing. The listeners exist only while PHONE matches. */
    const phone = window.matchMedia(PHONE);
    let areaScrolledAt = 0;
    let phoneOn = false;
    type Gesture = {
      x: number;
      y: number;
      t: number;
      up: boolean; // an inner area under the finger can still scroll up
      down: boolean;
      locked: boolean;
      mode: "read" | "native" | "armed";
      dir: number;
    };
    let touch: Gesture | null = null;

    const phoneActive = () =>
      phone.matches &&
      !!phoneStops &&
      root.classList.contains("page-snap") &&
      root.isConnected &&
      !document.querySelector(".site-stage > [data-motion-pop-id]");

    /* the page's top and the top of every phone stop (read fresh per gesture:
       steps may be rebuilt), clamped to the scrollable range */
    const phoneList = (): number[] => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const points = [0];
      root.querySelectorAll<HTMLElement>(phoneStops ?? "").forEach((el) => {
        if (el.getClientRects().length === 0) return;
        points.push(el.getBoundingClientRect().top + window.scrollY);
      });
      return [...new Set(points.map((p) => Math.round(Math.min(max, Math.max(0, p)))))].sort((a, b) => a - b);
    };

    /* where a page move from `y` in direction `dir` (1: down) lands; null: the
       browser scrolls (more of a tall step to show, or the page's end / top).
       Up from inside a step lands on its top; up from its top lands on the end
       of the step before (a tall one is entered at its foot, as on desktop). */
    const phoneTarget = (y: number, dir: number): number | null => {
      const list = phoneList();
      const screen = window.innerHeight;
      let i = 0;
      for (let k = 0; k < list.length; k++) if (list[k] <= y + EDGE) i = k;
      const next = i + 1 < list.length ? list[i + 1] : null;
      if (dir > 0) {
        if (next === null || y + screen < next - EDGE) return null;
        return next;
      }
      if (y > list[i] + EDGE) {
        const bottom = next ?? document.documentElement.scrollHeight;
        return bottom - list[i] > screen + EDGE ? null : list[i];
      }
      return i > 0 ? Math.max(list[i - 1], list[i] - screen) : null;
    };

    const onAreaScroll = (event: Event) => {
      if (event.target !== document) areaScrolledAt = performance.now();
    };
    const onTouchStart = (event: TouchEvent) => {
      touch = null;
      const t = event.touches[0];
      if (!t || event.touches.length > 1 || !phoneActive()) return;
      touch = {
        x: t.clientX,
        y: t.clientY,
        t: performance.now(),
        up: scrollsInside(event.target, -1, root),
        down: scrollsInside(event.target, 1, root),
        locked: animating,
        mode: "read",
        dir: 0,
      };
    };
    const onTouchMove = (event: TouchEvent) => {
      const s = touch;
      const t = event.touches[0];
      if (!s || !t) return;
      if (s.locked || s.mode === "armed") {
        if (event.cancelable) event.preventDefault();
        return;
      }
      if (s.mode === "native") return;
      const dx = t.clientX - s.x;
      const dy = s.y - t.clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP_PX) return;
      s.mode = "native";
      if (Math.abs(dx) > Math.abs(dy) || !event.cancelable) return;
      const dir = dy > 0 ? 1 : -1;
      if (dir > 0 ? s.down : s.up) return;
      if (areaScrolledAt >= s.t - COAST_MS) return;
      /* a target within EDGE (two stops that close) would arm a move that goes
         nowhere and hold the page: leave that gesture native */
      const to = phoneTarget(window.scrollY, dir);
      if (to === null || Math.abs(to - window.scrollY) <= EDGE) return;
      s.mode = "armed";
      s.dir = dir;
      event.preventDefault();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const s = touch;
      touch = null;
      const t = event.changedTouches[0];
      if (!s || !t || s.mode !== "armed" || animating) return;
      const dy = s.y - t.clientY;
      if (Math.abs(t.clientX - s.x) > Math.abs(dy) || Math.abs(dy) < SWIPE_PX || Math.sign(dy) !== s.dir) return;
      const to = phoneTarget(window.scrollY, s.dir);
      if (to !== null) go(to, true);
    };
    const onTouchCancel = () => {
      touch = null;
    };

    const attachPhone = () => {
      if (phoneOn) return;
      phoneOn = true;
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchCancel, { passive: true });
      document.addEventListener("scroll", onAreaScroll, { capture: true, passive: true });
    };
    const detachPhone = () => {
      if (!phoneOn) return;
      phoneOn = false;
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      document.removeEventListener("scroll", onAreaScroll, true);
      touch = null;
      cancel();
    };
    const onPhoneChange = () => {
      if (phone.matches && phoneStops) attachPhone();
      else detachPhone();
    };
    onPhoneChange();
    phone.addEventListener("change", onPhoneChange);

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    return () => {
      phone.removeEventListener("change", onPhoneChange);
      detachPhone();
      cancel();
      window.clearTimeout(settleTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [rootRef, stopSelector, reduced, phoneStops]);
}
