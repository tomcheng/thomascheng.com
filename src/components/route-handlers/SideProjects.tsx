import CarouselPage from "../common/CarouselPage";
import imgCardGames from "../../images/miscellaneous/card-games.jpg";
import imgDumplingRun from "../../images/miscellaneous/dumpling-run.png";
import imgVoronoia from "../../images/miscellaneous/voronoia.png";
import imgZenHues from "../../images/miscellaneous/zenhues.png";
import imgSocks from "../../images/miscellaneous/socks.png";
import imgBunchOfQuotes from "../../images/miscellaneous/bunch-of-quotes.png";
import imgBlockturnal from "../../images/miscellaneous/blockturnal.png";
import imgDiagonalStripeMan from "../../images/processing-faces/diagonal-stripe-man.jpg";
import imgSquareMan from "../../images/processing-faces/squareman.png";
import imgDiscoWoman from "../../images/processing-faces/discowoman.jpg";
import imgCircleWoman from "../../images/processing-faces/circlewoman.jpg";
import imgStripeMan from "../../images/processing-faces/stripeman.jpg";
import imgRadiating from "../../images/processing-faces/radiating.jpg";

// Games, apps and experiments together, in the order Thomas chose.
const SideProjects = () => (
  <CarouselPage
    pieces={[
      {
        type: "link",
        title: "Blockturnal",
        url: "https://blockturnal.com",
        width: 704,
        height: 468,
        image: imgBlockturnal
      },
      {
        type: "link",
        title: "Voronoia",
        url: "https://voronoia.com",
        width: 704,
        height: 468,
        image: imgVoronoia
      },
      {
        type: "link",
        title: "Zen Hues",
        url: "https://zenhues.com",
        width: 704,
        height: 468,
        image: imgZenHues
      },
      {
        type: "link",
        title: "Dumpling Run",
        url: "https://dumplingrun.com",
        width: 704,
        height: 468,
        image: imgDumplingRun
      },
      {
        type: "link",
        title: "Bunch of Quotes",
        url: "https://bunchofquotes.com",
        width: 704,
        height: 468,
        image: imgBunchOfQuotes
      },
      {
        type: "link",
        title: "Socks",
        url: "https://gameswithstrangers.com",
        width: 704,
        height: 468,
        image: imgSocks
      },
      {
        type: "link",
        title: "Card Games",
        url: "https://cardgames.life",
        width: 704,
        height: 468,
        image: imgCardGames
      },
      {
        type: "carousel",
        title: "Fun with Processing",
        width: 704,
        height: 468,
        images: [
          imgDiagonalStripeMan,
          imgSquareMan,
          imgDiscoWoman,
          imgCircleWoman,
          imgStripeMan,
          imgRadiating
        ]
      }
    ]}
  />
);

export default SideProjects;
