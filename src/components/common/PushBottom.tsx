import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

const PushBottom = styled.div`
  margin-bottom: 24px;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 36px;
  }
`;

export default PushBottom;
