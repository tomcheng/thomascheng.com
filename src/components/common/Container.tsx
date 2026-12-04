import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";

// Side padding of the page on phones.
export const MOBILE_GUTTER = 20;

const Container = styled.div`
  padding-left: ${MOBILE_GUTTER}px;
  padding-right: ${MOBILE_GUTTER}px;
  margin-right: auto;
  margin-left: auto;

  @media (min-width: ${breakpoints.sm.min}px) {
    box-sizing: content-box;
    width: 704px;
  }
`;

export default Container;
