import { Fragment } from "react";
import styled from "styled-components";
import BeforeAfter, { type BeforeAfterImage } from "../common/BeforeAfter";
import NudgeBottom from "../common/NudgeBottom";
import PageFooter from "../common/PageFooter";
import PushBottom from "../common/PushBottom";
import SectionTitle from "../common/SectionTitle";
import substackEditorBefore from "../../images/substack/website-editor-before.png";
import substackEditorAfter from "../../images/substack/website-editor-after.png";
import loopioWorkspaceBefore from "../../images/loopio/workspace-before.png";
import loopioWorkspaceAfter from "../../images/loopio/workspace-after.png";
import qcloudFormsBefore from "../../images/qcloud/forms-before.png";
import qcloudFormsAfter from "../../images/qcloud/forms-after.png";
import qcloudFormCreationBefore from "../../images/qcloud/form-creation-before.png";
import qcloudFormCreationAfter from "../../images/qcloud/form-creation-after.png";
import freshbooksDashboardBefore from "../../images/freshbooks/dashboard-before.png";
import freshbooksDashboardAfter from "../../images/freshbooks/dashboard-after.png";
import freshbooksReportsBefore from "../../images/freshbooks/reports-before.png";
import freshbooksReportsAfter from "../../images/freshbooks/reports-after.png";

type Comparison = {
  title: string;
  before: BeforeAfterImage;
  after: BeforeAfterImage;
};

type Project = {
  name: string;
  description: string;
  comparisons: Comparison[];
  // Screenshots of a web app, framed with a strip of browser chrome.
  showBrowserChrome?: boolean;
};

const PROJECTS: Project[] = [
  {
    name: "Substack",
    description:
      "Substack is a publishing platform for writers and creators. I rebuilt their website editor with more customization options, a cleaner interface and a theming system with seven new themes.",
    showBrowserChrome: true,
    comparisons: [
      {
        title: "Website Editor",
        before: { url: substackEditorBefore, width: 1024, height: 768 },
        after: { url: substackEditorAfter, width: 1024, height: 768 }
      }
    ]
  },
  {
    name: "Loopio",
    description:
      "Loopio makes software that helps teams answer RFPs. I co-designed their new project workspace and built it in React, adding an outline for navigating long RFPs and a clearer layout for each question.",
    showBrowserChrome: true,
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
    description:
      "Nulogy makes software for contract packagers and manufacturers. I redesigned QCloud, their quality control app, to make everyday tasks simpler and less error-prone, and helped build its new React front end.",
    showBrowserChrome: true,
    comparisons: [
      {
        title: "Forms",
        before: { url: qcloudFormsBefore, width: 1024, height: 768 },
        after: { url: qcloudFormsAfter, width: 1024, height: 768 }
      },
      {
        title: "Form Creation",
        before: { url: qcloudFormCreationBefore, width: 1024, height: 768 },
        after: { url: qcloudFormCreationAfter, width: 1024, height: 768 }
      }
    ]
  },
  {
    name: "FreshBooks",
    description:
      "FreshBooks makes invoicing and accounting software for small businesses. I led the redesign of their dashboard, adding charts of recent income and sections that can be collapsed and reordered.",
    comparisons: [
      {
        title: "Dashboard",
        before: { url: freshbooksDashboardBefore, width: 840, height: 449 },
        after: { url: freshbooksDashboardAfter, width: 840, height: 710 }
      },
      {
        title: "Reports",
        before: { url: freshbooksReportsBefore, width: 1077, height: 344 },
        after: { url: freshbooksReportsAfter, width: 840, height: 710 }
      }
    ]
  }
];

const ShortDivider = styled.div`
  margin: 25px 25% 20px;
  border-bottom: 1px solid #ddd;

  @media (min-width: 992px) {
    margin-top: 35px;
    margin-bottom: 30px;
  }
`;

const Work = () => (
  <div>
    {PROJECTS.map((project, index) => (
      <Fragment key={project.name}>
        {index > 0 && <ShortDivider />}
        <NudgeBottom>
          <SectionTitle>{project.name}</SectionTitle>
        </NudgeBottom>
        <PushBottom>{project.description}</PushBottom>
        {project.comparisons.map(comparison => (
          <PushBottom key={comparison.title}>
            <BeforeAfter
              title={comparison.title}
              before={comparison.before}
              after={comparison.after}
              showBrowserChrome={project.showBrowserChrome}
            />
          </PushBottom>
        ))}
      </Fragment>
    ))}
    <PageFooter />
  </div>
);

export default Work;
