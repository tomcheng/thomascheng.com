import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// Small italic serif text beside an image title, such as a carousel's "1 of 4"
// or a before/after set's "before / after".
const Caption = styled.div`
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  user-select: none;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 14px;
    line-height: 24px;
  }
`;

export default Caption;
