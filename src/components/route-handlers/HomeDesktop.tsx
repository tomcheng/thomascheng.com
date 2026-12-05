import styled from "styled-components";
import RandomImage from "../common/RandomImage";
import img0 from "../../images/logos/logo_1.jpg";
import img1 from "../../images/logos/logo_2.jpg";
import img2 from "../../images/logos/logo_3.jpg";
import img3 from "../../images/logos/logo_4.jpg";
import img4 from "../../images/logos/logo_5.jpg";
import img5 from "../../images/logos/logo_6.jpg";

// Offsets the body's top padding, which leaves room above other pages' first
// line, so the image sits as close under the header as it always has.
const RandomImageHome = styled(RandomImage)`
  margin-top: 13px;
  background-color: #ddd;
`;

const HomeDesktop = () => (
  <RandomImageHome images={[img0, img1, img2, img3, img4, img5]} />
);

export default HomeDesktop;
