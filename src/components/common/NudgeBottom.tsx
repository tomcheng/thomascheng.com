import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

const NudgeBottom = styled.div`
  margin-bottom: 8px;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 10px;
  }
`;

export default NudgeBottom;
