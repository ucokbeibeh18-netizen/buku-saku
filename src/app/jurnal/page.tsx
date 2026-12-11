import type { Metadata } from "next";
import { JournalDashboard } from "@/components/journal-dashboard";

export const metadata: Metadata = { title: "Jurnal Pemicu" };

export default function JurnalPage() {
  return <JournalDashboard />;
}
