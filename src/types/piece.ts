export type CarouselPiece = {
  type: "carousel";
  title: string;
  // When it was made; endYear makes it a range.
  startYear?: number;
  endYear?: number;
  images: string[];
  width: number;
  height: number;
  description?: string;
};

export type LinkPiece = {
  type: "link";
  title: string;
  // When it was first built.
  startYear?: number;
  url: string;
  // Shown after the link, e.g. a content warning.
  urlNote?: string;
  image: string;
  width: number;
  height: number;
};

export type Piece = CarouselPiece | LinkPiece;
