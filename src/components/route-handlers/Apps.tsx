import CarouselPage from "../common/CarouselPage";
import imgLetterfall from "../../images/miscellaneous/letterfall.png";
import img0 from "../../images/miscellaneous/insultinstitute.png";

const Apps = () => (
  <CarouselPage
    pieces={[
      {
        type: "link",
        title: "Letterfall",
        startYear: 2026,
        url: "https://letterfall.app",
        width: 704,
        height: 468,
        image: imgLetterfall
      },
      {
        type: "link",
        title: "Insult Institute",
        startYear: 2011,
        url: "https://insultinstitute.org",
        urlNote: "NSFW",
        width: 704,
        height: 468,
        image: img0
      }
    ]}
  />
);

export default Apps;
