import { Fragment } from "react";
import styled from "styled-components";
import BeforeAfter, { type BeforeAfterImage } from "../common/BeforeAfter";
import NudgeBottom from "../common/NudgeBottom";
import PageFooter from "../common/PageFooter";
import PushBottom from "../common/PushBottom";
import SectionTitle from "../common/SectionTitle";
import substackEditorBefore from "../../images/substack/website-editor-before.png";
import substackEditorAfter from "../../images/substack/website-editor-after.png";
import qcloudFormsBefore from "../../images/qcloud/forms-before.png";
import qcloudFormsAfter from "../../images/qcloud/forms-after.png";
import qcloudFormCreationBefore from "../../images/qcloud/form-creation-before.png";
import qcloudFormCreationAfter from "../../images/qcloud/form-creation-after.png";
import qcloudSheetFillingBefore from "../../images/qcloud/sheet-filling-before.png";
import qcloudSheetFillingAfter from "../../images/qcloud/sheet-filling-after.png";
import freshbooksDashboardBefore from "../../images/freshbooks/dashboard-before.png";
import freshbooksDashboardAfter from "../../images/freshbooks/dashboard-after.png";
import freshbooksReportsBefore from "../../images/freshbooks/reports-before.png";
import freshbooksReportsAfter from "../../images/freshbooks/reports-after.png";
import freshbooksClientBefore from "../../images/freshbooks/client-before.png";
import freshbooksClientAfter from "../../images/freshbooks/client-after.png";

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
      "Substack is a publishing platform for creators. Rebuilt its website editor with drag-and-drop, customizable content blocks and seven new themes.",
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
    name: "QCloud",
    description:
      "QCloud is a quality control app for packagers and manufacturers. Redesigned it to make everyday tasks simpler and less error-prone, and helped build its React front end.",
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
      },
      {
        title: "Sheet Filling",
        before: { url: qcloudSheetFillingBefore, width: 768, height: 640 },
        after: { url: qcloudSheetFillingAfter, width: 768, height: 640 }
      }
    ]
  },
  {
    name: "FreshBooks",
    description:
      "FreshBooks is invoicing and accounting software for small businesses. Led design on major projects, including the dashboard redesign.",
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
      },
      {
        title: "Client Page",
        before: { url: freshbooksClientBefore, width: 840, height: 714 },
        after: { url: freshbooksClientAfter, width: 840, height: 710 }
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
