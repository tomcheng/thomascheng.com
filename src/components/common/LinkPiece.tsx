import { Component } from "react";
import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";
import ImageHeader from "./ImageHeader";
import ScrollIntoView from "./ScrollIntoView";
import TextLink from "./TextLink";
import Years from "./Years";

const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

const Image = styled.img`
  display: block;

  @media (max-width: ${breakpoints.xs.max}px) {
    border-radius: 3px;
    background-clip: padding-box;
  }
`;

// The link beside the title, on phones kept at the desktop size rather than
// the larger phone body text, so it stays quieter than the title.
const Link = styled.span`
  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 14px;
  }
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
            <h4>
              {title}
              {startYear !== undefined && <Years start={startYear} />}
            </h4>
            <Link>
              <TextLink href={url} target="_blank" rel="noopener noreferrer">
                {displayUrl(url)}
              </TextLink>
              {urlNote && ` (${urlNote})`}
            </Link>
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
