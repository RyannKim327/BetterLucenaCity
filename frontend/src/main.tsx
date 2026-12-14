import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/index.css";
import { BrowserRouter, Route, Routes } from "react-router";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { LocaleProvider } from "@/components/theme/locale-provider";
import LocalePrompt from "@/components/theme/locale-prompt";
import PageLayout from "@/components/layout/page-layout";
import Home from "@/pages/home";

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
          </Routes>
        </LocaleProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
