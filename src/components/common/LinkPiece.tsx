import { Component } from "react";
import styled from "styled-components";
import ImageHeader from "./ImageHeader";
import PieceTitle from "./PieceTitle";
import ScrollIntoView from "./ScrollIntoView";
import TextLink from "./TextLink";
import Years from "./Years";

const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

const Image = styled.img`
  display: block;
  border-radius: var(--image-radius);
`;

type LinkPieceProps = {
  height: number;
  image: string;
  isActive: boolean;
  title: string;
  startYear?: number;
  url: string;
  urlNote?: string;
  width: number;
};

type LinkPieceState = {
  containerWidth: number;
};

class LinkPiece extends Component<LinkPieceProps, LinkPieceState> {
  state: LinkPieceState = { containerWidth: 0 };

  containerEl: HTMLDivElement | null = null;

  componentDidMount() {
    this.setDimensions();
    window.addEventListener("resize", this.setDimensions);
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.setDimensions);
  }

  setDimensions = () => {
    if (!this.containerEl) return;
    this.setState({ containerWidth: this.containerEl.offsetWidth });
  };

  render() {
    const { title, startYear, width, height, image, url, urlNote, isActive } =
      this.props;
    const { containerWidth } = this.state;
    const imageWidth = containerWidth;
    const imageHeight = Math.round((height / width) * containerWidth);
    return (
      <ScrollIntoView isActive={isActive}>
        <div
          ref={el => {
            this.containerEl = el;
          }}
        >
          <ImageHeader>
            <PieceTitle>
              {title}
              {startYear !== undefined && <Years start={startYear} />}
            </PieceTitle>
            <span>
              <TextLink href={url} target="_blank" rel="noopener noreferrer">
                {displayUrl(url)}
              </TextLink>
              {urlNote && ` (${urlNote})`}
            </span>
          </ImageHeader>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <Image
              src={image}
              width={imageWidth}
              height={imageHeight}
              style={{ width: "100%" }}
            />
          </a>
        </div>
      </ScrollIntoView>
    );
  }
}

export default LinkPiece;
