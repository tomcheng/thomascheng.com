import { Component } from "react";
import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";
import withResponsiveness from "../../higher-order-components/withResponsiveness";
import CarouselLayout from "./CarouselLayout";
import LinkPiece from "./LinkPiece";
import PageFooter from "./PageFooter";
import type { Piece } from "../../types/piece";

// Minimum pieces before the scroll-to-top footer is worth showing.
const MIN_PIECES_FOR_FOOTER = 3;

// Space between pieces, more than PushBottom so each reads on its own.
const PieceSpacing = styled.div`
  margin-bottom: 32px;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 48px;
  }
`;

type CarouselPageProps = {
  isMobile: boolean;
  pieces: Piece[];
};

type CarouselPageState = {
  activeIndex: number;
};

class CarouselPage extends Component<CarouselPageProps, CarouselPageState> {
  state: CarouselPageState = { activeIndex: 0 };

  handleClickPiece = (index: number) => {
    this.setState({ activeIndex: index });
  };

  render() {
    const { isMobile, pieces } = this.props;
    const { activeIndex } = this.state;

    return (
      <div>
        {pieces.map((piece, index) => {
          switch (piece.type) {
            case "carousel":
              return (
                <PieceSpacing
                  key={piece.title}
                  onClick={() => {
                    this.handleClickPiece(index);
                  }}
                >
                  <CarouselLayout
                    title={piece.title}
                    startYear={piece.startYear}
                    endYear={piece.endYear}
                    description={piece.description}
                    images={piece.images}
                    width={piece.width}
                    height={piece.height}
                    isMobile={isMobile}
                    isActive={index === activeIndex}
                  />
                </PieceSpacing>
              );
            case "link":
              return (
                <PieceSpacing key={piece.title}>
                  <LinkPiece
                    title={piece.title}
                    startYear={piece.startYear}
                    image={piece.image}
                    url={piece.url}
                    urlNote={piece.urlNote}
                    width={piece.width}
                    height={piece.height}
                    isActive={index === activeIndex}
                  />
                </PieceSpacing>
              );
            default:
              return null;
          }
        })}
        {/* The footer is a scroll-to-top control, so it only earns its place
            on a page long enough to scroll. Below three pieces there is
            nowhere to scroll back from. */}
        {pieces.length >= MIN_PIECES_FOR_FOOTER && <PageFooter />}
      </div>
    );
  }
}

export default withResponsiveness(CarouselPage);
