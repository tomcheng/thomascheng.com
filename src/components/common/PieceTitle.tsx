import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// The title of a single standalone piece on the design, games and apps pages,
// such as "Typography Booklet // 2009".
const PieceTitle = styled.h4`
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 15px;
  line-height: 22px;
  color: #333;

  @media (max-width: ${breakpoints.xs.max}px) {
    line-height: 24px;
  }
`;

export default PieceTitle;
