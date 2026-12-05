import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// Small text beside an image title, such as a carousel's "1 of 4"
// or a before/after set's "before / after".
const Caption = styled.div`
  font-family: var(--font-sans);
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
  user-select: none;

  @media (max-width: ${breakpoints.xs.max}px) {
    line-height: 24px;
  }
`;

export default Caption;
