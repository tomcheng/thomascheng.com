import React from "react";
import styled from "styled-components";
import Animations from "../../utils/animations";
import { cubicInOut } from "../../utils/easings";
import { constrain } from "../../utils/math";
import breakpoints from "../../utils/breakpoints";
import NudgeBottom from "./NudgeBottom";
import TouchHandler, { type DragEvent } from "./TouchHandler";

const SLIDER_WIDTH = 130;

export type BeforeAfterImage = {
  url: string;
  width: number;
  height: number;
};

type BeforeAfterProps = {
  before: BeforeAfterImage;
  after: BeforeAfterImage;
  title: string;
  // Draws a strip of browser window chrome above the screenshots.
  showBrowserChrome?: boolean;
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

const Header = styled(NudgeBottom)`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
`;

const SliderContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
`;

const BrowserChrome = styled.div`
  border-radius: 3px 3px 0 0;
  background-clip: padding-box;
  height: 20px;
  background-color: #d2d2d2;
  position: relative;

  &:before {
    content: "•••";
    color: #fff;
    position: absolute;
    letter-spacing: 5px;
    font-size: 18px;
    line-height: 20px;
    top: 1px;
    left: 10px;
  }
`;

const Frame = styled.div<{ $height: number; $hasChrome: boolean }>`
  overflow: hidden;
  background-color: #fff;
  position: relative;
  cursor: pointer;
  user-select: none;
  border: 1px solid #d2d2d2;
  border-radius: ${props => (props.$hasChrome ? "0 0 3px 3px" : "3px")};
  background-clip: padding-box;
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

const Image = styled.img<{ $maxWidth: number }>`
  display: block;
  width: 100%;
  margin: 0 auto;
  max-width: ${props => props.$maxWidth}px;
  pointer-events: none;
`;

const Slider = styled.div`
  position: relative;
  width: ${SLIDER_WIDTH}px;
  border-radius: 3px;
  background: linear-gradient(#e8e8e8, #eaeaea);
  border: 1px solid #e0e0e0;
  display: flex;
`;

const SliderOption = styled.div.attrs<{ $opacity: number }>(props => ({
  style: { opacity: props.$opacity }
}))`
  user-select: none;
  cursor: pointer;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 9px;
  letter-spacing: 1px;
  line-height: 24px;
  text-transform: uppercase;
  flex-basis: 50%;
  text-align: center;
  z-index: 1;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 11px;
    line-height: 32px;
  }
`;

const Indicator = styled.div.attrs<{ $ratio: number }>(props => ({
  style: {
    transform: `translate3d(${props.$ratio * (SLIDER_WIDTH * 0.5 + 1)}px, 0, 0)`
  }
}))`
  bottom: 0;
  left: 0;
  position: absolute;
  top: 0;
  width: calc(50% - 2px);
  border-radius: 3px;
  background-clip: padding-box;
  background-color: #fff;
  border: 1px solid #e0e0e0;
`;

const BeforeAfterSlider = ({ ratio }: { ratio: number }) => (
  <Slider>
    <Indicator $ratio={ratio} />
    <SliderOption $opacity={0.2 + 0.8 * (1 - ratio)}>Before</SliderOption>
    <SliderOption $opacity={0.2 + 0.8 * ratio}>After</SliderOption>
  </Slider>
);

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

  animateTo = (end: number) => {
    Animations.animate({
      name: this.animationName,
      start: this.state.ratio,
      end,
      duration: 250,
      easing: cubicInOut,
      onUpdate: ratio => {
        this.setState({ ratio });
      }
    });
  };

  handleTap = () => {
    this.animateTo(this.state.ratio < 0.5 ? 1 : 0);
  };

  // Dragging across the screenshot or the slider scrubs between the two
  // images; `distance` is how far a drag must travel to go from one to the
  // other. Vertical drags are left alone so the page still scrolls.
  handleDrag =
    (distance: () => number) =>
    ({ deltaX, direction, preventDefault }: DragEvent) => {
      if (!this.state.isDragging) {
        Animations.stop(this.animationName);
        this.setState({
          isDragging: true,
          ratioAtDragStart: this.state.ratio,
          isDraggingHorizontally: direction === "left" || direction === "right"
        });
      } else if (this.state.isDraggingHorizontally) {
        preventDefault();
        this.setState({
          ratio: constrain(
            this.state.ratioAtDragStart + deltaX / distance(),
            0,
            1
          )
        });
      }
    };

  handleDragFrame = this.handleDrag(() => this.state.width * 0.7 + 1);

  handleDragSlider = this.handleDrag(() => SLIDER_WIDTH * 0.5);

  handleDragRelease = () => {
    this.setState({ isDragging: false, isDraggingHorizontally: false });
    this.animateTo(this.state.ratio < 0.5 ? 0 : 1);
  };

  render() {
    const { before, after, title, showBrowserChrome = false } = this.props;
    const { width, ratio } = this.state;
    const height = Math.ceil(
      Math.max(fittedHeight(before, width), fittedHeight(after, width))
    );

    return (
      <div style={{ touchAction: "pan-y" }}>
        <Header>
          <h4>{title}</h4>
          <SliderContainer>
            <TouchHandler
              onDrag={this.handleDragSlider}
              onDragRelease={this.handleDragRelease}
              onTap={this.handleTap}
            >
              <BeforeAfterSlider ratio={ratio} />
            </TouchHandler>
          </SliderContainer>
        </Header>
        <TouchHandler
          onDrag={this.handleDragFrame}
          onDragRelease={this.handleDragRelease}
          onTap={this.handleTap}
        >
          {showBrowserChrome && <BrowserChrome />}
          <Frame
            ref={el => {
              this.frame = el;
            }}
            $height={height}
            $hasChrome={showBrowserChrome}
          >
            <Image
              alt={`${title}, before`}
              src={before.url}
              $maxWidth={before.width}
            />
            <AfterOuter $width={width} $ratio={ratio}>
              <AfterInner $width={width}>
                <Image
                  alt={`${title}, after`}
                  src={after.url}
                  $maxWidth={after.width}
                />
              </AfterInner>
            </AfterOuter>
          </Frame>
        </TouchHandler>
      </div>
    );
  }
}

export default BeforeAfter;
