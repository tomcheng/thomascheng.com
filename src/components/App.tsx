import type { ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navigation from "./navigation/Navigation";
import Home from "./route-handlers/Home";
import AcademicWork from "./route-handlers/AcademicWork";
import Work from "./route-handlers/Work";
import SideProjects from "./route-handlers/SideProjects";
import Contact from "./route-handlers/Contact";
import NotFound from "./NotFound/NotFoundComponent";
import Container from "./common/Container";
import { ROUTES, type RoutePath } from "../routes";

// Keyed by RoutePath so adding a route to src/routes.ts without adding its
// element here is a compile error, not a silent gap.
const routeElements: Record<RoutePath, ReactNode> = {
  "/": <Home />,
  "/side-projects": <SideProjects />,
  "/games": <Navigate to="/side-projects" replace />,
  "/apps": <Navigate to="/side-projects" replace />,
  "/design": <AcademicWork />,
  "/work": <Work />,
  "/contact": <Contact />
};

const App = () => (
  <Container>
    <Navigation />
    <Routes>
      {ROUTES.map(path => (
        <Route key={path} path={path} element={routeElements[path]} />
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Container>
);

export default App;
