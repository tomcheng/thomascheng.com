import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// The row above an image, carousel or before/after set: its title on the left
// and a caption or link on the right, on one baseline. A little closer to the
// image than NudgeBottom, so the two read together.
const ImageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 5px;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 7px;
  }
`;

export default ImageHeader;
