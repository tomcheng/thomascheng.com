import React from "react";
import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";
import { bezToEasing, cubicInOut, cubicOut } from "../../utils/easings";
import BeforeAfter, { type BeforeAfterImage } from "./BeforeAfter";

// A walkthrough of the Substack website editor, faked from screenshots
// of the real editor. A cursor moves to each control and clicks it, and the
// next screenshot comes in the way the editor would show it: carousels slide
// (scrolling the preview to the block when it's out of view), and everything
// else changes at once. Everything is laid out on a 1024×768 stage (the size the screenshots were taken at) and drawn
// on a canvas scaled to the width available.
//
// It sits on the after side of a before/after comparison and starts paused on
// the finished design, which is the after image. A play button runs it once,
// from the Classic theme to the finished design again.

const STAGE_WIDTH = 1024;
const STAGE_HEIGHT = 768;

const frameUrls = Object.entries(
  import.meta.glob<string>("../../images/substack/editor-demo/*.webp", {
    eager: true,
    import: "default"
  })
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url);

const FRAME = {
  classic: 0,
  letter: 1,
  blog: 2,
  gallery: 3,
  cinema: 4,
  colors: 5,
  colorsMidnight: 6,
  colorsAmber: 7,
  colorsMoody: 8,
  colorsNight: 9,
  fonts: 10,
  fontsChic: 11,
  fontsGloock: 12,
  // Back on the Layout tab, with the Photo below header hero.
  layout: 13,
  heroLargeName: 14,
  heroPhotoBehind: 15,
  // The preview scrolled down to the posts.
  postsFeatureListDown: 16,
  postsFeatureDown: 17,
  postsTwoColumnDown: 18,
  postsThreeColumnDown: 19,
  // Back at the top, before and after the last hero change.
  postsTwoColumn: 20,
  finished: 21
};

type Point = [number, number];
type Rect = [x: number, y: number, width: number, height: number];

// Where the controls are on the stage, from the editor's own layout.
const TARGET = {
  nextTheme: [252, 217],
  colorsTab: [103, 160],
  midnight: [204, 499],
  amber: [76, 597],
  moody: [145, 390],
  night: [76, 695],
  fontsTab: [174, 160],
  chic: [195, 439],
  // Second in the list: the demo moves it up from fourth.
  gloock: [140, 613],
  layoutTab: [31, 160],
  nextHero: [239, 289],
  // With the Photo below header hero, whose thumbnail sets where they are.
  nextPosts: [239, 446]
} satisfies Record<string, Point>;

const PREVIEW: Rect = [281, 0, 743, 768];

// A block whose layout changes with a carousel arrow: it slides sideways to
// the next layout, alone, while whatever is below it in the same column moves
// up or down to make room. `top` and the bottoms are measured from the
// screenshots; the rows above `top` don't change.
type BlockChange = {
  // The part that slides.
  slideX: number;
  slideWidth: number;
  // The column whose content below the block moves up or down.
  columnX: number;
  columnWidth: number;
  top: number;
  oldBottom: number;
  newBottom: number;
  // Shows behind the sliding part where a layout is shorter than the block.
  background: string;
};

// The preview's background in the Night palette, and the sidebar cards'.
const NIGHT = "#121212";
const CARD = "#fff";

// Where each Cinema hero ends at the top of the page: in the preview, and as
// the thumbnail in the sidebar.
const HERO_BOTTOM = {
  photoBelow: { preview: 617, sidebar: 403 },
  largeName: { preview: 568, sidebar: 407 },
  photoBehind: { preview: 426, sidebar: 393 }
};
type Hero = keyof typeof HERO_BOTTOM;

const heroChange = (from: Hero, to: Hero): BlockChange[] => [
  {
    slideX: 281,
    slideWidth: 743,
    columnX: 281,
    columnWidth: 743,
    top: 0,
    oldBottom: HERO_BOTTOM[from].preview,
    newBottom: HERO_BOTTOM[to].preview,
    background: NIGHT
  },
  {
    slideX: 17,
    slideWidth: 246,
    columnX: 0,
    columnWidth: 281,
    top: 313,
    oldBottom: HERO_BOTTOM[from].sidebar,
    newBottom: HERO_BOTTOM[to].sidebar,
    background: CARD
  }
];

// How far the preview scrolls down to the posts, in on-screen pixels.
const POSTS_SCROLL = 430;

// With the preview scrolled to the posts, the Posts block runs off the bottom,
// so nothing below it shows. It starts where the Photo below header hero
// ends. The thumbnails of the grids are a pixel taller than the lists'.
const postsChange = (
  oldThumbnailBottom: number,
  newThumbnailBottom: number
): BlockChange[] => [
  {
    slideX: 281,
    slideWidth: 743,
    columnX: 281,
    columnWidth: 743,
    top: HERO_BOTTOM.photoBelow.preview - POSTS_SCROLL,
    oldBottom: 768,
    newBottom: 768,
    background: NIGHT
  },
  {
    slideX: 17,
    slideWidth: 246,
    columnX: 0,
    columnWidth: 281,
    top: 470,
    oldBottom: oldThumbnailBottom,
    newBottom: newThumbnailBottom,
    background: CARD
  }
];

// How the next screenshot comes in. Anything outside the changing blocks or
// the scrolled area changes at once, as small controls (the dots) do.
type Transition =
  // All at once: themes, tabs, colours and fonts, as in the editor.
  | { kind: "snap" }
  | { kind: "blocks"; blocks: BlockChange[] }
  // Scrolls `area` to a block while the block changes layout (negative
  // distances scroll up). `via` is the old layout already scrolled there, and
  // the blocks' positions are the scrolled ones.
  | {
      kind: "scrollToBlocks";
      area: Rect;
      distance: number;
      via: number;
      blocks: BlockChange[];
    };

const SLIDE_DURATION = 320; // ms
const SCROLL_DURATION = 520; // ms

// The cursor moves to `at` and clicks.
type Step = {
  at: Point;
  frame: number;
  transition: Transition;
  // How long to stay on the new screenshot before moving on, in ms.
  hold: number;
};

const snap: Transition = { kind: "snap" };

// The demo rests on the finished design (the after image). Playing it starts
// over from Classic and builds the design up again.
const FIRST_FRAME = FRAME.classic;
const LAST_FRAME = FRAME.finished;

const click = (
  at: Point,
  frame: number,
  hold: number,
  transition: Transition = snap
): Step => ({ at, frame, transition, hold });

const STEPS: Step[] = [
  click(TARGET.nextTheme, FRAME.letter, 420),
  click(TARGET.nextTheme, FRAME.blog, 420),
  click(TARGET.nextTheme, FRAME.gallery, 420),
  click(TARGET.nextTheme, FRAME.cinema, 520),
  click(TARGET.colorsTab, FRAME.colors, 150),
  click(TARGET.midnight, FRAME.colorsMidnight, 220),
  click(TARGET.amber, FRAME.colorsAmber, 220),
  // Choosing a group applies its first palette.
  click(TARGET.moody, FRAME.colorsMoody, 220),
  click(TARGET.night, FRAME.colorsNight, 380),
  click(TARGET.fontsTab, FRAME.fonts, 150),
  click(TARGET.chic, FRAME.fontsChic, 200),
  click(TARGET.gloock, FRAME.fontsGloock, 380),
  click(TARGET.layoutTab, FRAME.layout, 150),
  // Every hero, round to where it started.
  click(TARGET.nextHero, FRAME.heroLargeName, 90, {
    kind: "blocks",
    blocks: heroChange("photoBelow", "largeName")
  }),
  click(TARGET.nextHero, FRAME.heroPhotoBehind, 90, {
    kind: "blocks",
    blocks: heroChange("largeName", "photoBehind")
  }),
  click(TARGET.nextHero, FRAME.layout, 150, {
    kind: "blocks",
    blocks: heroChange("photoBehind", "photoBelow")
  }),
  // Every posts layout, scrolling down to them, and round again to the grid.
  click(TARGET.nextPosts, FRAME.postsFeatureDown, 90, {
    kind: "scrollToBlocks",
    area: PREVIEW,
    distance: POSTS_SCROLL,
    via: FRAME.postsFeatureListDown,
    blocks: postsChange(554, 554)
  }),
  click(TARGET.nextPosts, FRAME.postsTwoColumnDown, 90, {
    kind: "blocks",
    blocks: postsChange(554, 555)
  }),
  click(TARGET.nextPosts, FRAME.postsThreeColumnDown, 90, {
    kind: "blocks",
    blocks: postsChange(555, 555)
  }),
  click(TARGET.nextPosts, FRAME.postsFeatureListDown, 90, {
    kind: "blocks",
    blocks: postsChange(555, 554)
  }),
  click(TARGET.nextPosts, FRAME.postsFeatureDown, 90, {
    kind: "blocks",
    blocks: postsChange(554, 554)
  }),
  click(TARGET.nextPosts, FRAME.postsTwoColumnDown, 240, {
    kind: "blocks",
    blocks: postsChange(554, 555)
  }),
  // Back up to the hero for Large name, and a beat on the finished design
  // before it ends.
  click(TARGET.nextHero, FRAME.finished, 1200, {
    kind: "scrollToBlocks",
    area: PREVIEW,
    distance: -POSTS_SCROLL,
    via: FRAME.postsTwoColumn,
    blocks: heroChange("photoBelow", "largeName")
  })
];

const FIRST_HOLD = 250; // ms after pressing play before the first move
const PRESS_DURATION = 110; // ms, button down and back up

// A hand on a mouse: a quick start and a long, slowing approach.
const reach = bezToEasing([0.35, 0.1, 0.15, 1]);

// The same "random" wobble every loop.
const random = (() => {
  let seed = 7;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
const between = (min: number, max: number) => min + random() * (max - min);

type Move = {
  start: number;
  end: number;
  from: Point;
  to: Point;
  // The control point of the curved path, off to one side of the straight
  // line.
  control: Point;
};
type FrameChange = {
  at: number;
  frame: number;
  previous: number;
  transition: Transition;
};

const curveControl = (from: Point, to: Point, bend: number): Point => {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const distance = Math.hypot(x1 - x0, y1 - y0) || 1;
  return [
    (x0 + x1) / 2 + ((y1 - y0) / distance) * bend,
    (y0 + y1) / 2 - ((x1 - x0) / distance) * bend
  ];
};

// The whole loop laid out in time, from the steps above.
const buildTimeline = () => {
  const moves: Move[] = [];
  const presses: number[] = [];
  const frames: FrameChange[] = [];
  // Starts where the last step left it.
  let position: Point = STEPS[STEPS.length - 1].at;
  let frame = FIRST_FRAME;
  let time = FIRST_HOLD;

  const moveTo = (to: Point, duration: number, bend: number) => {
    moves.push({
      start: time,
      end: time + duration,
      from: position,
      to,
      control: curveControl(position, to, bend)
    });
    time += duration;
    position = to;
  };

  for (const step of STEPS) {
    // Never quite the same spot twice.
    const target: Point = [
      step.at[0] + between(-1.5, 1.5),
      step.at[1] + between(-1.5, 1.5)
    ];
    const [x0, y0] = position;
    const distance = Math.hypot(target[0] - x0, target[1] - y0);
    if (distance > 6) {
      // Longer moves take longer, but less than in proportion (Fitts's law).
      const duration = 70 + 95 * Math.log2(distance / 24 + 1);
      const bend = distance * between(0.06, 0.14) * (random() < 0.5 ? -1 : 1);
      if (distance > 160) {
        // Overshoot a little, then correct.
        const ux = (target[0] - x0) / distance;
        const uy = (target[1] - y0) / distance;
        const over = Math.min(14, distance * between(0.02, 0.035));
        const sideways = between(-4, 4);
        moveTo(
          [
            target[0] + ux * over - uy * sideways,
            target[1] + uy * over + ux * sideways
          ],
          duration,
          bend
        );
        moveTo(target, between(110, 150), 0);
      } else {
        moveTo(target, duration, bend);
      }
      time += between(40, 80); // settle before clicking
    } else {
      moveTo(target, 80, 0);
      time += between(90, 160); // the beat between repeated clicks
    }

    presses.push(time);
    time += PRESS_DURATION;
    frames.push({
      at: time,
      frame: step.frame,
      previous: frame,
      transition: step.transition
    });
    frame = step.frame;
    time += transitionDuration(step.transition) * 0.5 + step.hold;
  }
  return { moves, presses, frames, duration: time, rest: position };
};

function transitionDuration(transition: Transition) {
  if (transition.kind === "blocks") return SLIDE_DURATION;
  if (transition.kind === "scrollToBlocks") return SCROLL_DURATION;
  return 0;
}

const TIMELINE = buildTimeline();

const cursorAt = (t: number): Point => {
  let position = TIMELINE.rest;
  for (const move of TIMELINE.moves) {
    if (t < move.start) break;
    if (t >= move.end) {
      position = move.to;
      continue;
    }
    const p = reach((t - move.start) / (move.end - move.start));
    const q = 1 - p;
    return [
      q * q * move.from[0] + 2 * q * p * move.control[0] + p * p * move.to[0],
      q * q * move.from[1] + 2 * q * p * move.control[1] + p * p * move.to[1]
    ];
  }
  return position;
};

const pressAt = (t: number) => {
  for (const start of TIMELINE.presses) {
    if (t >= start && t < start + PRESS_DURATION)
      return Math.sin((Math.PI * (t - start)) / PRESS_DURATION);
  }
  return 0;
};

const changeAt = (t: number) => {
  let change: FrameChange | null = null;
  for (const c of TIMELINE.frames) {
    if (c.at <= t) change = c;
  }
  return change;
};

// Draws one area of a screenshot, shifted by (dx, dy), clipped to the area.
const drawArea = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  [x, y, width, height]: Rect,
  dx: number,
  dy: number
) => {
  ctx.drawImage(image, x, y, width, height, x + dx, y + dy, width, height);
};

// A scrolled area part-way (`progress`, 0 to 1) between two screenshots that
// overlap by all but `distance`. A negative distance scrolls up.
const drawScroll = (
  ctx: CanvasRenderingContext2D,
  previous: HTMLImageElement,
  next: HTMLImageElement,
  area: Rect,
  distance: number,
  progress: number
) => {
  // Scrolling up is scrolling down from the next screenshot, backwards.
  if (distance < 0) {
    drawScrollDown(ctx, next, previous, area, -distance, 1 - progress);
  } else {
    drawScrollDown(ctx, previous, next, area, distance, progress);
  }
};

const drawScrollDown = (
  ctx: CanvasRenderingContext2D,
  previous: HTMLImageElement,
  next: HTMLImageElement,
  area: Rect,
  distance: number,
  progress: number
) => {
  const scrolled = progress * distance;
  const [x, y, width, height] = area;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  drawArea(ctx, previous, area, 0, -scrolled);
  drawArea(ctx, next, area, 0, distance - scrolled);
  ctx.restore();
};

// Where the content below a block starts in a screenshot.
type BelowSource = { image: HTMLImageElement; from: number };

// One block's layout change, part-way through: the old layout leaves to the
// left as the new one comes in from the right, as with the carousel's next
// arrow, while the block's height eases to the new layout's and the content
// below follows it.
const drawBlockChange = (
  ctx: CanvasRenderingContext2D,
  previous: HTMLImageElement,
  next: HTMLImageElement,
  block: BlockChange,
  progress: number,
  // How far below its place in the screenshots to draw it, as when the area
  // it's in is part-way through scrolling to it.
  offset = 0,
  // More of what's below the block, for when it reaches past the screenshots.
  below?: BelowSource
) => {
  const { slideX, slideWidth, columnX, columnWidth, top } = block;
  const { oldBottom, newBottom } = block;
  const slid = cubicOut(progress);
  const height =
    oldBottom - top + (newBottom - oldBottom) * cubicInOut(progress);
  const bottom = top + height + offset;

  ctx.save();
  ctx.beginPath();
  ctx.rect(columnX, top + offset, columnWidth, STAGE_HEIGHT - top - offset);
  ctx.clip();
  // Below the block: the same content in both, so the old screenshot's fills
  // in wherever the new one's runs out.
  const sources: BelowSource[] = [
    ...(below ? [below] : []),
    { image: previous, from: oldBottom },
    { image: next, from: newBottom }
  ];
  for (const { image, from } of sources) {
    const start = Math.max(0, from);
    if (start < STAGE_HEIGHT)
      ctx.drawImage(
        image,
        columnX,
        start,
        columnWidth,
        STAGE_HEIGHT - start,
        columnX,
        bottom + start - from,
        columnWidth,
        STAGE_HEIGHT - start
      );
  }
  // Beside the sliding part, such as the card's edges around a thumbnail.
  ctx.drawImage(
    next,
    columnX,
    top,
    columnWidth,
    height,
    columnX,
    top + offset,
    columnWidth,
    height
  );
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(slideX, top + offset, slideWidth, height);
  ctx.clip();
  ctx.fillStyle = block.background;
  ctx.fillRect(slideX, top + offset, slideWidth, height);
  for (const [image, from, to, dx] of [
    [previous, top, oldBottom, -slid * slideWidth],
    [next, top, newBottom, (1 - slid) * slideWidth]
  ] as const) {
    ctx.drawImage(
      image,
      slideX,
      from,
      slideWidth,
      to - from,
      slideX + dx,
      from + offset,
      slideWidth,
      to - from
    );
  }
  ctx.restore();
};

const Stage = styled.div`
  position: relative;
  overflow: hidden;
  background-color: #fff;
  aspect-ratio: ${STAGE_WIDTH} / ${STAGE_HEIGHT};
`;

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 100%;
`;

const CursorLayer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: ${STAGE_WIDTH}px;
  height: ${STAGE_HEIGHT}px;
  transform-origin: 0 0;
  pointer-events: none;
`;

// A rounded arrowhead, larger than a real pointer, so it reads as part of
// the demo rather than the visitor's own cursor.
const CURSOR_TIP = 6; // where the tip is in the cursor's own box
const CURSOR_PATH = "M6 6 L32 17 L20.5 21 L16.5 32.5 Z";
const Cursor = styled.svg`
  position: absolute;
  top: 0;
  left: 0;
  width: 38px;
  height: 38px;
  overflow: visible;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.3));
  transform-origin: ${CURSOR_TIP}px ${CURSOR_TIP}px;
  transition: opacity 0.2s;
  will-change: transform;
`;

// How far through the demo, along the bottom of the frame; drag along it to
// scrub. With a mouse it shows while the pointer is over a demo that has
// started; on touch screens, while it plays, with a larger target and a
// handle.
const Progress = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 14px;
  display: flex;
  align-items: flex-end;
  opacity: 0;
  transition: opacity 0.2s;
  cursor: pointer;
  touch-action: none;

  @media (hover: hover) {
    ${Stage}:hover &,
    &[data-scrubbing] {
      opacity: 1;
    }
  }

  @media (hover: none) {
    height: 32px;

    &[data-playing] {
      opacity: 1;
    }
  }
`;

const ProgressTrack = styled.div`
  position: relative;
  width: 100%;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.15);

  @media (hover: none) {
    height: 5px;
  }
`;

const ProgressFill = styled.div`
  position: absolute;
  inset: 0;
  background-color: #333;
  transform-origin: 0 0;
  will-change: transform;
`;

// The handle, on touch screens. It's drawn over the before/after rather than
// in the frame, which would cut off its lower half; draw() centres it on the
// track.
const ProgressThumb = styled.div`
  display: none;
  position: absolute;
  top: 0;
  left: 0;
  width: 14px;
  height: 14px;
  margin: -7px 0 0 -7px;
  pointer-events: none;
  border-radius: 50%;
  background-color: #333;
  /* A white rim, like the cursor's, so it shows on the dark frames. */
  box-shadow:
    0 0 0 2px #fff,
    0 1px 4px rgba(0, 0, 0, 0.3);
  transition:
    opacity 0.2s,
    transform 0.15s;

  @media (hover: none) {
    display: block;
  }

  &[data-scrubbing] {
    transform: scale(1.3);
  }
`;

const PlayButton = styled.button.attrs({ type: "button" })`
  appearance: none;
  position: absolute;
  top: 50%;
  left: 50%;
  width: 84px;
  height: 84px;
  margin: -42px 0 0 -42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background-color: #333;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  pointer-events: auto;
  transition:
    opacity 0.2s,
    transform 0.2s,
    background-color 0.2s;

  &:hover {
    background-color: #1a1a1a;
  }

  &:active {
    transform: scale(0.94);
  }

  svg {
    display: block;
    margin: 0 auto;
  }

  /* Smaller on phones, where the frame is small. */
  @media (max-width: ${breakpoints.xs.max}px) {
    width: 64px;
    height: 64px;
    margin: -32px 0 0 -32px;

    svg {
      width: 24px;
      height: 26px;
    }
  }
`;

type EditorDemoProps = {
  title: string;
  // The before screenshot, and the finished design the demo rests on.
  before: BeforeAfterImage;
  after: BeforeAfterImage;
};

type EditorDemoState = { width: number; isPlaying: boolean };

// Pauses when less than this much of the demo is in view.
const SCROLLED_AWAY = 0.3;

class EditorDemo extends React.Component<EditorDemoProps, EditorDemoState> {
  state: EditorDemoState = { width: 0, isPlaying: false };

  stage: HTMLDivElement | null = null;
  canvas: HTMLCanvasElement | null = null;
  cursor: SVGSVGElement | null = null;
  progress: HTMLDivElement | null = null;
  progressFill: HTMLDivElement | null = null;
  progressThumb: HTMLDivElement | null = null;
  images: HTMLImageElement[] = [];

  // Time into the demo, in ms; advances only while playing.
  time = 0;
  // Whether it's playing, for drawing: state.isPlaying only changes on the
  // next render, and drawing the frame between as playing from the start
  // flashes the first screenshot.
  isPlaying = false;
  // While the progress bar is being dragged, time follows the finger.
  isScrubbing = false;
  lastTick = 0;
  request = 0;
  resizeObserver: ResizeObserver | null = null;
  intersectionObserver: IntersectionObserver | null = null;

  componentDidMount() {
    // Only the finished design (the after image) loads with the page; the
    // screenshots load when someone goes to play it (see loadImages).
    this.resizeObserver = new ResizeObserver(this.resize);
    // Scrolled mostly out of view, it pauses, and waits with the play button
    // to be resumed.
    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < SCROLLED_AWAY && this.isPlaying)
          this.pause();
      },
      { threshold: SCROLLED_AWAY }
    );
    if (this.stage) {
      this.resizeObserver.observe(this.stage);
      this.intersectionObserver.observe(this.stage);
    }
    this.request = requestAnimationFrame(this.tick);
  }

  componentWillUnmount() {
    cancelAnimationFrame(this.request);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
  }

  // On play, or a little before: when the pointer reaches the play button or
  // it gets focus.
  loadImages = () => {
    if (this.images.length) return;
    this.images = frameUrls.map(url => {
      const image = new Image();
      image.decoding = "async";
      image.src = url;
      return image;
    });
  };

  // Whether the screenshots for time `t` have loaded. Playback waits for them,
  // rather than skip ahead, on a slow connection.
  isReadyAt(t: number) {
    const change = changeAt(t);
    const frames = change
      ? [change.frame, change.previous]
      : [this.isPlaying || t > 0 ? FIRST_FRAME : LAST_FRAME];
    if (change?.transition.kind === "scrollToBlocks")
      frames.push(change.transition.via);
    return frames.every(i => this.images[i]?.complete);
  }

  resize = () => {
    if (!this.stage) return;
    const width = this.stage.offsetWidth;
    this.setState({ width });
    if (this.canvas) {
      const ratio = window.devicePixelRatio || 1;
      this.canvas.width = Math.round(width * ratio);
      this.canvas.height = Math.round(
        width * (STAGE_HEIGHT / STAGE_WIDTH) * ratio
      );
    }
  };

  tick = (now: number) => {
    const elapsed = this.lastTick ? Math.min(100, now - this.lastTick) : 0;
    this.lastTick = now;
    if (
      this.isPlaying &&
      !this.isScrubbing &&
      this.isReadyAt(this.time + elapsed)
    ) {
      this.time += elapsed;
      // Played through: resting on the finished design, ready to play again.
      if (this.time >= TIMELINE.duration) {
        this.time = 0;
        this.setPlaying(false);
      }
    }
    this.draw();
    this.request = requestAnimationFrame(this.tick);
  };

  draw() {
    const t = this.time;
    const hasStarted = t > 0 || this.isPlaying;
    const ctx = this.canvas?.getContext("2d");
    if (ctx && this.canvas) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(
        this.canvas.width / STAGE_WIDTH,
        this.canvas.height / STAGE_HEIGHT
      );
      ctx.imageSmoothingQuality = "high";
      this.drawFrame(ctx, t, hasStarted);
    }
    if (this.cursor) {
      const [x, y] = cursorAt(t);
      const scale = 1 - 0.14 * pressAt(t);
      this.cursor.style.transform = `translate(${x - CURSOR_TIP}px, ${y - CURSOR_TIP}px) scale(${scale})`;
      this.cursor.style.opacity = hasStarted ? "1" : "0";
    }
    if (this.progress)
      this.progress.style.visibility = hasStarted ? "visible" : "hidden";
    const ratio = t / TIMELINE.duration;
    if (this.progressFill)
      this.progressFill.style.transform = `scaleX(${ratio})`;
    const thumb = this.progressThumb;
    if (thumb) {
      thumb.style.visibility = hasStarted ? "visible" : "hidden";
      // Centred on the track as measured (not the fill, which is scaled):
      // the before/after rounds its height up to a whole pixel, so its bottom
      // can sit just below the track's.
      const track = this.progressFill?.parentElement;
      if (hasStarted && track && thumb.offsetParent) {
        const box = track.getBoundingClientRect();
        const parent = thumb.offsetParent.getBoundingClientRect();
        thumb.style.left = `${box.left + box.width * ratio - parent.left}px`;
        thumb.style.top = `${box.top + box.height / 2 - parent.top}px`;
      }
    }
  }

  drawFrame(ctx: CanvasRenderingContext2D, t: number, hasStarted: boolean) {
    const change = changeAt(t);
    // Paused at the start, it shows where it ends: the finished design.
    const next =
      this.images[
        change ? change.frame : hasStarted ? FIRST_FRAME : LAST_FRAME
      ];
    if (!next?.complete) return;
    ctx.drawImage(next, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    if (!change) return;
    const previous = this.images[change.previous];
    const { transition } = change;
    if (transition.kind === "snap") return;
    const duration = transitionDuration(transition);
    const progress = Math.min(1, (t - change.at) / duration);
    if (progress >= 1 || !previous?.complete) return;

    if (transition.kind === "blocks") {
      for (const block of transition.blocks)
        drawBlockChange(ctx, previous, next, block, progress);
    } else {
      const { area, distance, blocks } = transition;
      const via = this.images[transition.via];
      if (!via?.complete) return;
      const eased = cubicInOut(progress);
      drawScroll(ctx, previous, via, area, distance, eased);
      const offset = distance * (1 - eased);
      const [areaX, , areaWidth] = area;
      for (const block of blocks) {
        const isInArea =
          block.columnX >= areaX && block.columnX < areaX + areaWidth;
        if (!isInArea) {
          drawBlockChange(ctx, via, next, block, progress);
          continue;
        }
        // Scrolling up, the bottom of the area is further down the page than
        // `via` reaches; the old layout, scrolled, still has it.
        const below: BelowSource | undefined =
          distance < 0
            ? { image: previous, from: block.oldBottom + distance }
            : undefined;
        drawBlockChange(ctx, via, next, block, progress, offset, below);
      }
    }
  }

  seekTo(clientX: number) {
    if (!this.progress) return;
    const { left, width } = this.progress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - left) / width));
    // Stops just short of the end, which would reset to the start.
    this.time = Math.min(ratio * TIMELINE.duration, TIMELINE.duration - 1);
  }

  startScrub = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button > 0) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-scrubbing", "");
    this.progressThumb?.setAttribute("data-scrubbing", "");
    this.isScrubbing = true;
    this.loadImages();
    this.seekTo(event.clientX);
  };

  scrub = (event: React.PointerEvent<HTMLDivElement>) => {
    if (this.isScrubbing) this.seekTo(event.clientX);
  };

  endScrub = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!this.isScrubbing) return;
    this.isScrubbing = false;
    event.currentTarget.removeAttribute("data-scrubbing");
    this.progressThumb?.removeAttribute("data-scrubbing");
  };

  // Keeps the before/after's own tap and swipe handling off the bar.
  stopPropagation = (event: React.SyntheticEvent) => {
    event.stopPropagation();
  };

  setPlaying(isPlaying: boolean) {
    this.isPlaying = isPlaying;
    this.setState({ isPlaying });
  }

  play = () => {
    this.loadImages();
    this.setPlaying(true);
  };

  pause = () => {
    this.setPlaying(false);
  };

  renderOverlay = (ratio: number) => {
    const isShown = !this.state.isPlaying && ratio > 0.99;
    return (
      <>
        <PlayButton
          aria-label={this.time > 0 ? "Resume the demo" : "Play the demo"}
          onClick={this.play}
          onPointerEnter={this.loadImages}
          onPointerDown={this.loadImages}
          onFocus={this.loadImages}
          tabIndex={isShown ? 0 : -1}
          style={{
            opacity: isShown ? 1 : 0,
            pointerEvents: isShown ? "auto" : "none"
          }}
        >
          <svg width="32" height="35" viewBox="0 0 24 26" aria-hidden>
            <path
              d="M6 4.5 L20 13 L6 21.5 Z"
              fill="#fff"
              stroke="#fff"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </PlayButton>
        <ProgressThumb
          ref={el => {
            this.progressThumb = el;
          }}
          style={{ opacity: this.state.isPlaying && ratio > 0.99 ? 1 : 0 }}
        />
      </>
    );
  };

  render() {
    const { title, before, after } = this.props;
    const { width, isPlaying } = this.state;
    const scale = width / STAGE_WIDTH;

    const stage = (
      <Stage
        ref={el => {
          this.stage = el;
        }}
        role="img"
        aria-label={`${title}, after: a walkthrough switching themes and layouts, then colors and fonts`}
      >
        <Canvas
          ref={el => {
            this.canvas = el;
          }}
          style={{
            backgroundImage: `url(${after.url})`,
            backgroundSize: "100% 100%"
          }}
        />
        <CursorLayer style={{ transform: `scale(${scale})` }}>
          <Cursor
            ref={el => {
              this.cursor = el;
            }}
            viewBox="0 0 38 38"
            aria-hidden
          >
            {/* A white rim, then the arrowhead; round joins round its corners. */}
            <path
              d={CURSOR_PATH}
              fill="#fff"
              stroke="#fff"
              strokeWidth="8"
              strokeLinejoin="round"
            />
            <path
              d={CURSOR_PATH}
              fill="#1a1a1a"
              stroke="#1a1a1a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </Cursor>
        </CursorLayer>
        <Progress
          ref={el => {
            this.progress = el;
          }}
          data-playing={isPlaying || undefined}
          onPointerDown={this.startScrub}
          onPointerMove={this.scrub}
          onPointerUp={this.endScrub}
          onPointerCancel={this.endScrub}
          onTouchStart={this.stopPropagation}
          onTouchMove={this.stopPropagation}
          onTouchEnd={this.stopPropagation}
          onClick={this.stopPropagation}
        >
          <ProgressTrack>
            <ProgressFill
              ref={el => {
                this.progressFill = el;
              }}
            />
          </ProgressTrack>
        </Progress>
      </Stage>
    );

    return (
      <BeforeAfter
        title={title}
        before={before}
        after={after}
        afterContent={stage}
        isLocked={isPlaying}
        onLockedTap={this.pause}
        onSwitch={this.pause}
        renderOverlay={this.renderOverlay}
      />
    );
  }
}

export default EditorDemo;
