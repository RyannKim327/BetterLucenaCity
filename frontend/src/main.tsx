import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import { BrowserRouter, Route, Routes } from "react-router";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { LocaleProvider } from "@/components/theme/locale-provider";
import LocalePrompt from "@/components/theme/locale-prompt";
import PageLayout from "@/components/layout/page-layout";
import Home from "@/pages/home";
import AboutPage from "@/pages/about";
import ServicesPage from "@/pages/services";
import AnnouncementsPage from "@/pages/announcements/index";
import AnnouncementDetailPage from "@/pages/announcements/detail";
import FaresPage from "@/pages/fares";
import TransparencyPage from "@/pages/transparency/index";
import LocalBudgetPage from "@/pages/transparency/local-budget";
import NationalProjectsPage from "@/pages/transparency/national-projects";
import ProcurementPage from "@/pages/transparency/procurement";
import LegalPage from "@/pages/legal/index";
import LegalDetailPage from "@/pages/legal/detail";
import FDPPage from "@/pages/legal/fdp";
import HistoryPage from "@/pages/history";
import BarangaysPage from "@/pages/barangays";
import ContributorsPage from "@/pages/contributors";
import ContributePage from "@/pages/contribute";
import ContributeAnnouncementPage from "@/pages/contribute-announcement";
import ContributeOrdinancePage from "@/pages/contribute-ordinance";
import ContributeEvacuationPage from "@/pages/contribute-evacuation";
import ContributeTransparencyPage from "@/pages/contribute-transparency";
import ContributeFaresPage from "@/pages/contribute-fares";
import ContributeIssuePage from "@/pages/contribute-issue";
import ReportPage from "@/pages/report";

function P({ children }: { children: ReactNode }) {
  return <PageLayout>{children}</PageLayout>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LocaleProvider>
          <LocalePrompt />
          <Routes>
            <Route element={<P><Home /></P>} path="/" />
            <Route element={<P><AboutPage /></P>} path="/about" />
            <Route element={<P><ServicesPage /></P>} path="/services" />
            <Route element={<P><AnnouncementsPage /></P>} path="/announcements" />
            <Route element={<P><AnnouncementDetailPage /></P>} path="/announcements/:id" />
            <Route element={<P><FaresPage /></P>} path="/fares" />
            <Route element={<P><TransparencyPage /></P>} path="/transparency" />
            <Route element={<P><LocalBudgetPage /></P>} path="/transparency/local-budget" />
            <Route element={<P><NationalProjectsPage /></P>} path="/transparency/national-projects" />
            <Route element={<P><ProcurementPage /></P>} path="/transparency/procurement" />
            <Route element={<P><LegalPage /></P>} path="/legal" />
            <Route element={<P><FDPPage /></P>} path="/legal/fdp" />
            <Route element={<P><LegalDetailPage /></P>} path="/legal/:id" />
            <Route element={<P><HistoryPage /></P>} path="/history" />
            <Route element={<P><BarangaysPage /></P>} path="/barangays" />
            <Route element={<P><ContributorsPage /></P>} path="/contributors" />
            <Route element={<P><ContributePage /></P>} path="/contribute" />
            <Route element={<P><ContributeAnnouncementPage /></P>} path="/contribute/announcement" />
            <Route element={<P><ContributeOrdinancePage /></P>} path="/contribute/ordinance" />
            <Route element={<P><ContributeEvacuationPage /></P>} path="/contribute/evacuation" />
            <Route element={<P><ContributeTransparencyPage /></P>} path="/contribute/transparency" />
            <Route element={<P><ContributeFaresPage /></P>} path="/contribute/fares" />
            <Route element={<P><ContributeIssuePage /></P>} path="/contribute/issue" />
            <Route element={<P><ReportPage /></P>} path="/report" />
          </Routes>
        </LocaleProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
