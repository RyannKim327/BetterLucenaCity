import { StrictMode } from "react";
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

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LocaleProvider>
          <LocalePrompt />
          <Routes>
            <Route
              element={
                <PageLayout>
                  <Home />
                </PageLayout>
              }
              path="/"
            />
            <Route
              element={
                <PageLayout>
                  <AboutPage />
                </PageLayout>
              }
              path="/about"
            />
            <Route
              element={
                <PageLayout>
                  <ServicesPage />
                </PageLayout>
              }
              path="/services"
            />
          </Routes>
        </LocaleProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
