import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// The title of a project on the work page, heading a group of sets, such as
// "Substack // 2021 – 2026".
const ProjectTitle = styled.h3`
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 15px;
  line-height: 22px;
  color: #333;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 18px;
    line-height: 24px;
  }
`;

export default ProjectTitle;
