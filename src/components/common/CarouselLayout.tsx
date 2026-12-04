import React from "react";
import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";
import NudgeBottom from "./NudgeBottom";
import ScrollIntoView from "./ScrollIntoView";
import Carousel from "./Carousel";
import Years from "./Years";

const HeaderWithTitleOnly = styled(NudgeBottom)`
  display: flex;
  justify-content: space-between;
`;

const Counter = styled.div`
  user-select: none;
  color: #aaa;
  cursor: pointer;
  font-size: 12px;
  line-height: 19px;
  font-weight: 400;
  font-style: italic;
  align-self: flex-end;
  min-width: 45px;
  text-align: right;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 14px;
    line-height: 24px;
  }
`;

type CarouselLayoutProps = {
  height: number;
  images: string[];
  isActive: boolean;
  isMobile: boolean;
  width: number;
  description?: string;
  title?: string;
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
    const { description, title, startYear, endYear, isActive, ...other } =
      this.props;
    const heading = (
      <h4>
        {title}
        {startYear !== undefined && <Years start={startYear} end={endYear} />}
      </h4>
    );

    return (
      <ScrollIntoView isActive={isActive}>
        {/* Vertical scrolling and pinch-zoom stay with the browser; horizontal
            drags are handled here. */}
        <div style={{ touchAction: "pan-y pinch-zoom" }}>
          {description ? (
            <NudgeBottom>
              {heading}
              <NudgeBottom>{description}</NudgeBottom>
              <NudgeBottom>{this.renderCounter()}</NudgeBottom>
            </NudgeBottom>
          ) : (
            <HeaderWithTitleOnly>
              {heading}
              {this.renderCounter()}
            </HeaderWithTitleOnly>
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
