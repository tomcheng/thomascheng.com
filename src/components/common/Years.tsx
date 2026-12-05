import styled from "styled-components";

// Follows a title after a " // " divider, as on the resume, in lighter greys
// so the title stands out.
const Divided = styled.span`
  font-weight: 400;
  font-size: 14px;
  color: #999;

  &:before {
    color: #bbb;
    content: " // ";
  }
`;

type YearsProps = {
  start: number;
  // Leave out for a single year.
  end?: number | "Present";
};

// A range has a thin space either side of its en dash.
const THIN_SPACE = "\u2009";

const Years = ({ start, end }: YearsProps) => (
  <Divided>
    {start}
    {end !== undefined && `${THIN_SPACE}–${THIN_SPACE}${end}`}
  </Divided>
);

export default Years;
