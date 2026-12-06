import React, { type ReactNode } from "react";
import styled from "styled-components";
import Animations from "../../utils/animations";
import { cubicInOut } from "../../utils/easings";
import { constrain } from "../../utils/math";
import Caption from "./Caption";
import ImageHeader from "./ImageHeader";
import ImageLabel from "./ImageLabel";
import TouchHandler, {
  type DragEvent,
  type DragReleaseEvent
} from "./TouchHandler";

// How far a finger must travel before a drag is read as horizontal or
// vertical. Deciding on the first touchmove, as before, let a few pixels of
// diagonal wobble lock a swipe into a page scroll.
const AXIS_LOCK_DISTANCE = 6;

// A release past either of these switches to the image in the swipe's
// direction, instead of snapping back to the nearer one.
const SWITCH_DISTANCE = 0.08; // fraction of a full switch
const SWITCH_VELOCITY = 0.2; // px per ms

const ANIMATION_DURATION = 250; // ms

// The steepest start easeFrom allows without overshooting the end.
const MAX_START_SLOPE = 3;

// An easing that starts with slope `slope` (in the same units as its output
// and time, both 0 to 1) and comes to rest at 1: a cubic Hermite curve.
const easeFrom = (slope: number) => {
  const m = constrain(slope, 0, MAX_START_SLOPE);
  return (t: number) => m * t * (1 - t) * (1 - t) + t * t * (3 - 2 * t);
};

export type BeforeAfterImage = {
  url: string;
  width: number;
  height: number;
};

type BeforeAfterProps = {
  before: BeforeAfterImage;
  // Sizes the frame; shown unless afterContent is given.
  after: BeforeAfterImage;
  title: string;
  // Shown in place of the after image, at the frame's width.
  afterContent?: ReactNode;
  // While locked, a tap calls onLockedTap instead of switching.
  isLocked?: boolean;
  onLockedTap?: () => void;
  // Called when the before / after words are clicked or a swipe starts.
  onSwitch?: () => void;
  // Drawn over the frame, outside the touch handling, given how far the after
  // image is revealed.
  renderOverlay?: (ratio: number) => ReactNode;
};

type BeforeAfterState = {
  width: number;
  // 0 shows the before image, 1 the after image; in between, the after image
  // is revealed from the left.
  ratio: number;
  isDragging: boolean;
  isDraggingHorizontally: boolean;
  ratioAtDragStart: number;
};

const FrameWrapper = styled.div`
  position: relative;
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

// Rounded like the images on the other pages, without a border.
const Frame = styled.div<{ $height: number }>`
  overflow: hidden;
  background-color: #fff;
  position: relative;
  cursor: pointer;
  user-select: none;
  border-radius: var(--image-radius);
  height: ${props => props.$height}px;
`;

const AfterOuter = styled.div.attrs<{ $width: number; $ratio: number }>(
  props => ({ style: { width: `${props.$width * props.$ratio}px` } })
)`
  position: absolute;
  overflow: hidden;
  bottom: 0;
  top: 0;
  left: 0;
  background-color: #fff;
`;

const AfterInner = styled.div<{ $width: number }>`
  width: ${props => props.$width}px;
`;

// Loaded only as the set nears the viewport; the frame's height comes from the
// image sizes given in props, so nothing shifts when they arrive.
const Image = styled.img.attrs({ loading: "lazy", decoding: "async" })<{
  $maxWidth: number;
}>`
  display: block;
  width: 100%;
  margin: 0 auto;
  max-width: ${props => props.$maxWidth}px;
  pointer-events: none;
`;

// "before / after", with the shown image's word darker.
const Switch = styled(Caption)`
  color: #ccc;
`;

// Darkens from #ccc to #777 as `$on` goes from 0 to 1, so the words cross-fade
// during a drag.
const SwitchOption = styled.button.attrs<{ $on: number }>(props => {
  const shade = Math.round(204 - 85 * props.$on);
  return {
    type: "button",
    style: { color: `rgb(${shade}, ${shade}, ${shade})` }
  };
})<{ $on: number }>`
  appearance: none;
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  font: inherit;
  cursor: pointer;
`;

// Scales an image's height to the frame width, without enlarging it.
const fittedHeight = (image: BeforeAfterImage, frameWidth: number) =>
  image.width < frameWidth
    ? image.height
    : (image.height / image.width) * frameWidth;

class BeforeAfter extends React.Component<BeforeAfterProps, BeforeAfterState> {
  static nextId = 0;

  state: BeforeAfterState = {
    width: 0,
    ratio: 1,
    isDragging: false,
    isDraggingHorizontally: false,
    ratioAtDragStart: 1
  };

  frame: HTMLDivElement | null = null;

  animationName = `before-after-${BeforeAfter.nextId++}`;

  componentDidMount() {
    this.setDimensions();
    window.addEventListener("resize", this.setDimensions);
    window.addEventListener("orientationchange", this.setDimensions);
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.setDimensions);
    window.removeEventListener("orientationchange", this.setDimensions);
    Animations.stop(this.animationName);
  }

  setDimensions = () => {
    if (this.frame) this.setState({ width: this.frame.offsetWidth });
  };

  // Animates to `end`. After a drag, `velocity` (ratio per ms) is how fast
  // the finger was moving: the animation starts at that speed and eases to a
  // stop, so letting go doesn't stall and restart the motion.
  animateTo = (end: number, velocity = 0) => {
    const start = this.state.ratio;
    const span = end - start;
    let duration = ANIMATION_DURATION;
    let easing = cubicInOut;
    if (velocity !== 0 && span !== 0) {
      const speed = Math.max(0, velocity / span); // of the span, per ms
      // A fast flick near the end finishes sooner rather than slowing down.
      duration = constrain(MAX_START_SLOPE / speed, 80, ANIMATION_DURATION);
      easing = easeFrom(speed * duration);
    }
    Animations.animate({
      name: this.animationName,
      start,
      end,
      duration,
      easing,
      onUpdate: ratio => {
        this.setState({ ratio });
      }
    });
  };

  switchTo = (end: number) => {
    this.props.onSwitch?.();
    this.animateTo(end);
  };

  handleTap = () => {
    if (this.props.isLocked) {
      this.props.onLockedTap?.();
      return;
    }
    this.animateTo(this.state.ratio < 0.5 ? 1 : 0);
  };

  // How far a drag must travel to go from one image to the other.
  dragDistance = () => this.state.width * 0.7 + 1;

  // Dragging across the screenshot scrubs between the two images. Vertical
  // drags are left alone so the page still scrolls.
  handleDrag = ({ deltaX, deltaY, direction, preventDefault }: DragEvent) => {
    if (!this.state.isDragging) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < AXIS_LOCK_DISTANCE)
        return;
      Animations.stop(this.animationName);
      const isDraggingHorizontally =
        direction === "left" || direction === "right";
      if (isDraggingHorizontally) this.props.onSwitch?.();
      this.setState({
        isDragging: true,
        ratioAtDragStart: this.state.ratio,
        isDraggingHorizontally
      });
    } else if (this.state.isDraggingHorizontally) {
      preventDefault();
      this.setState({
        ratio: constrain(
          this.state.ratioAtDragStart + deltaX / this.dragDistance(),
          0,
          1
        )
      });
    }
  };

  // Settles a horizontal drag on the image it was heading towards: a quick
  // flick or a short drag is enough, and only a drag that barely moved goes
  // back to where it started.
  handleDragRelease = ({ velocityX }: DragReleaseEvent) => {
    const { isDragging, isDraggingHorizontally, ratio, ratioAtDragStart } =
      this.state;
    this.setState({ isDragging: false, isDraggingHorizontally: false });
    if (!isDragging || !isDraggingHorizontally) return;

    const moved = ratio - ratioAtDragStart;
    let target = ratioAtDragStart < 0.5 ? 0 : 1;
    if (Number.isFinite(velocityX) && Math.abs(velocityX) >= SWITCH_VELOCITY)
      target = velocityX > 0 ? 1 : 0;
    else if (Math.abs(moved) >= SWITCH_DISTANCE) target = moved > 0 ? 1 : 0;
    this.animateTo(target, velocityX / this.dragDistance());
  };

  render() {
    const { before, after, title, afterContent, renderOverlay } = this.props;
    const { width, ratio } = this.state;
    const height = Math.ceil(
      Math.max(fittedHeight(before, width), fittedHeight(after, width))
    );

    // Vertical scrolling and pinch-zoom stay with the browser; horizontal
    // drags are handled here.
    return (
      <div style={{ touchAction: "pan-y pinch-zoom" }}>
        <ImageHeader>
          <ImageLabel>{title}</ImageLabel>
          <Switch>
            <SwitchOption $on={1 - ratio} onClick={() => this.switchTo(0)}>
              before
            </SwitchOption>
            {" / "}
            <SwitchOption $on={ratio} onClick={() => this.switchTo(1)}>
              after
            </SwitchOption>
          </Switch>
        </ImageHeader>
        <FrameWrapper>
          <TouchHandler
            onDrag={this.handleDrag}
            onDragRelease={this.handleDragRelease}
            onTap={this.handleTap}
          >
            <Frame
              ref={el => {
                this.frame = el;
              }}
              $height={height}
            >
              <Image
                alt={`${title}, before`}
                src={before.url}
                $maxWidth={before.width}
              />
              <AfterOuter $width={width} $ratio={ratio}>
                <AfterInner $width={width}>
                  {afterContent ?? (
                    <Image
                      alt={`${title}, after`}
                      src={after.url}
                      $maxWidth={after.width}
                    />
                  )}
                </AfterInner>
              </AfterOuter>
            </Frame>
          </TouchHandler>
          {renderOverlay && <Overlay>{renderOverlay(ratio)}</Overlay>}
        </FrameWrapper>
      </div>
    );
  }
}

export default BeforeAfter;
