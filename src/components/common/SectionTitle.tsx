import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

const SectionTitle = styled.h3`
  font-size: 16px;
  line-height: 22px;
  letter-spacing: 0.5px;
  text-transform: uppercase;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 15px;
    line-height: 24px;
  }
`;

export default SectionTitle;
