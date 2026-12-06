import { Fragment } from "react";
import styled from "styled-components";
import breakpoints from "../../utils/breakpoints";
import BeforeAfter, { type BeforeAfterImage } from "../common/BeforeAfter";
import EditorDemo from "../common/EditorDemo";
import CarouselLayout from "../common/CarouselLayout";
import { MOBILE_GUTTER } from "../common/Container";
import substackEditorBefore from "../../images/substack/website-editor-before.png";
import substackEditorDemoEnd from "../../images/substack/editor-demo/21-large-twocol.webp";
import PageFooter from "../common/PageFooter";
import ProjectTitle from "../common/ProjectTitle";
import PushBottom from "../common/PushBottom";
import TextLink from "../common/TextLink";
import Years from "../common/Years";
import loopioWorkspaceBefore from "../../images/loopio/workspace-before.png";
import loopioWorkspaceAfter from "../../images/loopio/workspace-after.png";
import qcloudFormsBefore from "../../images/qcloud/forms-before.png";
import qcloudFormsAfter from "../../images/qcloud/forms-after.png";
import qcloudFormCreationBefore from "../../images/qcloud/form-creation-before.png";
import qcloudFormCreationAfter from "../../images/qcloud/form-creation-after.png";
import qcloudFormFillingBefore from "../../images/qcloud/sheet-filling-landscape-before.png";
import qcloudFormFillingAfter from "../../images/qcloud/sheet-filling-landscape-after.png";
import freshbooksDashboardBefore from "../../images/freshbooks/dashboard-before.png";
import freshbooksDashboardAfter from "../../images/freshbooks/dashboard-after.png";
import freshbooksReportsBefore from "../../images/freshbooks/reports-before.png";
import freshbooksReportsAfter from "../../images/freshbooks/reports-after.png";
import freshbooksClientBefore from "../../images/freshbooks/client-before.png";
import freshbooksClientAfter from "../../images/freshbooks/client-after.png";
import freshbooksStyleGuide1 from "../../images/freshbooks/styleguide-1.png";
import freshbooksStyleGuide2 from "../../images/freshbooks/styleguide-2.png";
import freshbooksStyleGuide3 from "../../images/freshbooks/styleguide-3.png";
import freshbooksStyleGuide4 from "../../images/freshbooks/styleguide-4.png";
import withResponsiveness from "../../higher-order-components/withResponsiveness";

type Comparison = {
  title: string;
  before: BeforeAfterImage;
  after: BeforeAfterImage;
  // The after side plays the editor walkthrough, which ends on `after`.
  isEditorDemo?: boolean;
};

// A set of screenshots with no before, shown as a carousel.
type Gallery = {
  title: string;
  images: string[];
  width: number;
  height: number;
};

type Project = {
  name: string;
  url: string;
  // The years worked at the company; no end year shows as "Present".
  startYear: number;
  endYear?: number;
  // The first mention of the company name in the description links to url.
  description: string;
  comparisons: Comparison[];
  // Shown after the comparisons.
  galleries?: Gallery[];
};

const PROJECTS: Project[] = [
  {
    name: "Substack",
    startYear: 2021,
    endYear: 2026,
    url: "https://substack.com",
    description:
      "Substack is a publishing platform for writers and creators. I rebuilt their website editor with more customization options, a cleaner interface and a theming system with several new themes.",
    comparisons: [
      {
        title: "Website Editor",
        before: { url: substackEditorBefore, width: 1024, height: 768 },
        after: { url: substackEditorDemoEnd, width: 1024, height: 768 },
        isEditorDemo: true
      }
    ]
  },
  {
    name: "Loopio",
    startYear: 2018,
    endYear: 2020,
    url: "https://loopio.com",
    description:
      "Loopio makes software that helps teams answer RFPs. I co-designed their new project workspace and built it in React, adding an outline for navigating long RFPs and a clearer layout for each question. We also developed an internal design system called LoopUI.",
    comparisons: [
      {
        title: "Project Workspace",
        before: { url: loopioWorkspaceBefore, width: 1024, height: 768 },
        after: { url: loopioWorkspaceAfter, width: 1024, height: 768 }
      }
    ]
  },
  {
    name: "Nulogy",
    startYear: 2014,
    endYear: 2016,
    url: "https://nulogy.com",
    description:
      "Nulogy makes software for contract packagers and manufacturers. I redesigned QCloud, their quality control app, to make everyday tasks simpler and less error-prone, and helped build its new React front end.",
    comparisons: [
      {
        title: "QCloud Forms",
        before: { url: qcloudFormsBefore, width: 1024, height: 768 },
        after: { url: qcloudFormsAfter, width: 1024, height: 768 }
      },
      {
        title: "Form Creation",
        before: { url: qcloudFormCreationBefore, width: 1024, height: 768 },
        after: { url: qcloudFormCreationAfter, width: 1024, height: 768 }
      },
      {
        title: "Form Filling",
        before: { url: qcloudFormFillingBefore, width: 1024, height: 768 },
        after: { url: qcloudFormFillingAfter, width: 1024, height: 768 }
      }
    ]
  },
  {
    name: "FreshBooks",
    startYear: 2011,
    endYear: 2014,
    url: "https://www.freshbooks.com",
    description:
      "FreshBooks makes invoicing and accounting software for small businesses. I led the redesign of several key surfaces, including the dashboard, reports page and client page. I also developed a set of visual guidelines to document their design language for internal use.",
    comparisons: [
      {
        title: "Dashboard",
        before: { url: freshbooksDashboardBefore, width: 840, height: 449 },
        after: { url: freshbooksDashboardAfter, width: 840, height: 710 }
      },
      {
        title: "Reports Page",
        before: { url: freshbooksReportsBefore, width: 1077, height: 344 },
        after: { url: freshbooksReportsAfter, width: 840, height: 710 }
      },
      {
        title: "Client Page",
        before: { url: freshbooksClientBefore, width: 840, height: 714 },
        after: { url: freshbooksClientAfter, width: 840, height: 710 }
      }
    ],
    galleries: [
      {
        title: "Style Guide",
        images: [
          freshbooksStyleGuide1,
          freshbooksStyleGuide2,
          freshbooksStyleGuide3,
          freshbooksStyleGuide4
        ],
        width: 1080,
        height: 660
      }
    ]
  }
];

const linkCompanyName = ({ name, url, description }: Project) => {
  const index = description.indexOf(name);
  if (index === -1) return description;
  return (
    <>
      {description.slice(0, index)}
      <TextLink href={url} target="_blank" rel="noopener noreferrer">
        {name}
      </TextLink>
      {description.slice(index + name.length)}
    </>
  );
};

// Closer than NudgeBottom, so the title reads with its description.
const TitleRow = styled.div`
  margin-bottom: 2px;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 4px;
  }
`;

// Between projects: a short centred rule on desktop; on phones one across the
// screen, as far from each project as the first is from the header.
const Divider = styled.div`
  margin: 40px 25% 36px;
  border-bottom: 2px solid #ddd;

  @media (max-width: ${breakpoints.xs.max}px) {
    margin: 24px -${MOBILE_GUTTER}px;
  }
`;

// A project's sets, with a little more room below them on phones than above
// the next project's title.
const Sets = styled(PushBottom)`
  @media (max-width: ${breakpoints.xs.max}px) {
    margin-bottom: 32px;
  }
`;

// A little tighter than PushBottom, so the description reads with the
// screenshots under it. A size up on phones, where a paragraph is easier to
// read larger.
const Description = styled.div`
  margin-bottom: 8px;

  @media (max-width: ${breakpoints.xs.max}px) {
    font-size: 15px;
    line-height: 24px;
  }
`;

// Tighter than PushBottom: sets of one company read as a group. A thin rule
// above each set parts it from the description or the set before it, lighter
// than the divider between projects.
const Comparison = styled.div`
  border-top: 1px solid #ddd;
  padding-top: 8px;

  & + & {
    margin-top: 20px;
  }

  @media (max-width: ${breakpoints.xs.max}px) {
    & + & {
      margin-top: 16px;
    }
  }
`;

const ResponsiveCarousel = withResponsiveness(CarouselLayout);

const Work = () => (
  <div>
    {PROJECTS.map((project, index) => (
      <Fragment key={project.name}>
        {index > 0 && <Divider />}
        <TitleRow>
          <ProjectTitle>
            {project.name}
            <Years
              start={project.startYear}
              end={project.endYear ?? "Present"}
            />
          </ProjectTitle>
        </TitleRow>
        <Description>{linkCompanyName(project)}</Description>
        <Sets>
          {project.comparisons.map(comparison => (
            <Comparison key={comparison.title}>
              {comparison.isEditorDemo ? (
                <EditorDemo
                  title={comparison.title}
                  before={comparison.before}
                  after={comparison.after}
                />
              ) : (
                <BeforeAfter
                  title={comparison.title}
                  before={comparison.before}
                  after={comparison.after}
                />
              )}
            </Comparison>
          ))}
          {project.galleries?.map(gallery => (
            <Comparison key={gallery.title}>
              <ResponsiveCarousel
                title={gallery.title}
                isTitleLabel
                images={gallery.images}
                width={gallery.width}
                height={gallery.height}
                isActive={false}
              />
            </Comparison>
          ))}
        </Sets>
      </Fragment>
    ))}
    <PageFooter />
  </div>
);

export default Work;
