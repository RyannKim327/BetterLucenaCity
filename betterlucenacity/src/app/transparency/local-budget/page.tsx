import { PageHeader } from "@/components/layout/page-header";
import { LucenaBudgetSection } from "@/components/transparency/lucena-budget-section";
import { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Budget & Spending",
  description:
    "National budget appropriations, programs, and FY2027 proposed projects selected for Lucena City, Quezon from the BetterGov.ph PH Budget Data API.",
  keywords: [
    "Lucena City Local Budget",
    "Lucena City Budget and Spending",
    "Lucena City National Budget",
    "Lucena City GAA",
    "Lucena City NEP 2027",
  ],
  authors: [
    {
      name: "RyannKim327",
      url: "https://github.com/RyannKim327"
    }
  ]
};

export default function LocalBudget() {
  return (
    <div>
      <PageHeader
        eyebrow="Kagastusan"
        title="Budget & Spending"
        description="National appropriations and proposed FY2027 projects selected for Lucena City, Quezon — from the enacted GAA, the NEP, and the House bill." />

      <LucenaBudgetSection />
    </div>
  )
}
