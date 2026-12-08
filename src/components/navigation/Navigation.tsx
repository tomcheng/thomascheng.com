import { NavLink, useLocation } from "react-router-dom";
import styled from "styled-components";
import Container from "../common/Container";
import Logo from "../common/Logo";
import breakpoints from "../../utils/breakpoints";

type Link = { title: string; path: string; hiddenOnMobile?: boolean };

const LINKS: Link[] = [
  { title: "Work", path: "/work" },
  { title: "Side Projects", path: "/side-projects" },
  // The design page is still served at /design but left out of the nav.
  { title: "Contact", path: "/contact", hiddenOnMobile: true }
];

// On the phone home page the bar is just the links on the page's grey: the
// page doesn't scroll, and the logo is already shown large in the middle.
const Header = styled.div<{ $isHome: boolean }>`
  background-color: rgba(255, 255, 255, 0.96);
  border-bottom: 1px solid #e0e0e0;
  top: 0;
  z-index: 1000;
  left: 0;
  position: fixed;
  width: 100%;

  @media (max-width: ${breakpoints.xs.max}px) {
    height: 56px;
    ${props =>
      props.$isHome &&
      `
      background-color: transparent;
      border-bottom-color: transparent;
    `}
  }
  @media (min-width: ${breakpoints.sm.min}px) {
    height: 64px;
    display: flex;
    align-items: center;
  }
`;

const HeaderContainer = styled(Container)`
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
`;

const MobileLink = styled(NavLink)<{ $isHome: boolean }>`
  @media (min-width: ${breakpoints.sm.min}px) {
    display: none;
  }
  @media (max-width: ${breakpoints.xs.max}px) {
    visibility: ${props => (props.$isHome ? "hidden" : "visible")};
  }
`;

// The name and tagline on one line, like a title and its years.
const DesktopLink = styled(NavLink)`
  display: flex;
  align-items: baseline;

  @media (max-width: ${breakpoints.xs.max}px) {
    display: none;
  }
`;

const Name = styled.div`
  color: #333;
  font-size: 18px;
  line-height: 22px;
  font-weight: 700;
  font-family: var(--font-serif);
`;

const Position = styled.div`
  color: #666;
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 14px;
  line-height: 22px;

  &:before {
    content: "//";
    margin: 0 7px;
    color: #bbb;
    font-style: normal;
  }
`;

const Nav = styled.div`
  align-items: center;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-right: -8px;
  }
  display: flex;
  justify-content: flex-end;
`;

const NavItem = styled.div<{ $hiddenOnMobile?: boolean }>`
  color: #333;
  font-size: 14px;
  line-height: 19px;

  @media (max-width: ${breakpoints.xs.max}px) {
    display: ${props => (props.$hiddenOnMobile ? "none" : "block")};
  }
`;

const StyledNavLink = styled(NavLink)`
  opacity: 0.35;
  color: #333;
  display: block;
  line-height: 40px;
  padding: 1px 7px 0;

  @media (max-width: ${breakpoints.xs.max}px) {
    line-height: 48px;
    padding: 1px 8px 0;
  }
  vertical-align: center;

  &.active {
    opacity: 1;
    font-weight: 500;
  }
  &:hover,
  &:active {
    color: #333;
  }
`;

// On the home page no link is active, so all are shown in the body grey; on
// phones, where they stand alone above the logo, in medium dark grey.
const NavLinkHome = styled(StyledNavLink)`
  &&,
  &&:hover,
  &&:active {
    color: #666;
    opacity: 1;
  }

  @media (max-width: ${breakpoints.xs.max}px) {
    font-weight: 500;

    &&,
    &&:hover,
    &&:active {
      color: #333;
    }
  }
`;

const NavText = styled.span`
  padding-bottom: 3px;

  .active & {
    border-bottom: 3px solid #333;
  }
  /* Not on phones, where a tapped link would keep its hover underline. */
  @media (min-width: ${breakpoints.sm.min}px) {
    &:hover {
      border-bottom: 3px solid #333;
    }
  }
`;

// GitHub Pages 301-redirects "/resume" to "/resume/", so a trailing slash
// must not change which page this renders as. Only strip it when there is
// more than just the root slash, so "/" is left untouched.
const normalizePathname = (pathname: string) =>
  pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;

const Navigation = () => {
  const { pathname } = useLocation();
  const normalizedPathname = normalizePathname(pathname);
  const isHome = normalizedPathname === "/";

  const LinkComponent = isHome ? NavLinkHome : StyledNavLink;
  return (
    <Header $isHome={isHome}>
      <HeaderContainer>
        <MobileLink to="/" $isHome={isHome} tabIndex={isHome ? -1 : undefined}>
          <Logo />
        </MobileLink>
        <DesktopLink to="/">
          <Name>Thomas Cheng</Name>
          <Position>Design Engineer</Position>
        </DesktopLink>
        <Nav>
          {LINKS.map(link => (
            <NavItem key={link.title} $hiddenOnMobile={link.hiddenOnMobile}>
              <LinkComponent to={link.path}>
                <NavText>{link.title}</NavText>
              </LinkComponent>
            </NavItem>
          ))}
        </Nav>
      </HeaderContainer>
    </Header>
  );
};

export default Navigation;
