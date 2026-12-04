import styled from "styled-components";

// A link that reads as part of the text around it: same colour, underlined.
const TextLink = styled.a`
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #bbb;
  text-underline-offset: 2px;

  &:hover,
  &:active {
    color: #333;
    text-decoration: underline;
    text-decoration-color: currentColor;
  }
`;

export default TextLink;
