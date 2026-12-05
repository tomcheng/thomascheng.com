import React from "react";
import styled from "styled-components";
import Caption from "./Caption";
import ImageHeader from "./ImageHeader";
import PieceTitle from "./PieceTitle";
import ImageLabel from "./ImageLabel";
import NudgeBottom from "./NudgeBottom";
import ScrollIntoView from "./ScrollIntoView";
import Carousel from "./Carousel";
import Years from "./Years";

// The title, description and counter stacked, for a carousel with a
// description.
const StackedHeader = styled(ImageHeader)`
  display: block;
`;

// In the grey of the years beside a title. Clicking it goes to the next image.
const Counter = styled(Caption)`
  color: #999;
  cursor: pointer;
  min-width: 45px;
  text-align: right;
`;

type CarouselLayoutProps = {
  height: number;
  images: string[];
  isActive: boolean;
  isMobile: boolean;
  width: number;
  description?: string;
  title?: string;
  // Shows the title as a quiet label, for a carousel within a larger piece.
  isTitleLabel?: boolean;
  startYear?: number;
  endYear?: number;
};

type CarouselLayoutState = {
  currentPane: number;
};

class CarouselLayout extends React.Component<
  CarouselLayoutProps,
  CarouselLayoutState
> {
  state: CarouselLayoutState = { currentPane: 0 };

  carouselEl: Carousel | null = null;

  renderCounter = () =>
    this.props.images.length > 1 && (
      <Counter onClick={this.handleClickCounter}>
        {`${this.state.currentPane + 1} of ${this.props.images.length}`}
      </Counter>
    );

  handleClickCounter = () => {
    if (!this.carouselEl) return;
    this.carouselEl.goToNextPane();
  };

  handleUpdatePane = (pane: number) => {
    this.setState({ currentPane: pane });
  };

  render() {
    const {
      description,
      title,
      isTitleLabel,
      startYear,
      endYear,
      isActive,
      ...other
    } = this.props;
    const counter = this.renderCounter();
    const heading = isTitleLabel ? (
      <ImageLabel>{title}</ImageLabel>
    ) : (
      <PieceTitle>
        {title}
        {startYear !== undefined && <Years start={startYear} end={endYear} />}
      </PieceTitle>
    );

    return (
      <ScrollIntoView isActive={isActive}>
        {/* Vertical scrolling and pinch-zoom stay with the browser; horizontal
            drags are handled here. */}
        <div style={{ touchAction: "pan-y pinch-zoom" }}>
          {description ? (
            <StackedHeader>
              {heading}
              {/* The last line's own margin would collapse into the
                  header's and widen the gap above the carousel. */}
              {counter ? (
                <>
                  <NudgeBottom>{description}</NudgeBottom>
                  {counter}
                </>
              ) : (
                description
              )}
            </StackedHeader>
          ) : (
            <ImageHeader>
              {heading}
              {counter}
            </ImageHeader>
          )}
          <Carousel
            {...other}
            onUpdatePane={this.handleUpdatePane}
            ref={el => {
              this.carouselEl = el;
            }}
          />
        </div>
      </ScrollIntoView>
    );
  }
}

export default CarouselLayout;
