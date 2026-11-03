import type { Metadata } from "next";
import "./demo.css";

export const metadata: Metadata = {
  description: "A frontend prototype of DiaGraph's patient and clinician views, built on one synthetic patient record. Not for clinical use.",
};

export default function DemoLayout({ children }: LayoutProps<"/demo">) {
  return children;
}
