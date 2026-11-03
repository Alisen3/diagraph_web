import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer, Arrow } from "../site-chrome";
import { getPatient } from "./_data/api";
import { ageOn } from "./_data/format";

export const metadata: Metadata = { title: "Prototype — DiaGraph" };

export default async function DemoHome() {
  const patient = await getPatient();
  return <><Header/><main className="wrap document-page demo-home">
    <header>
      <p className="label">Interactive prototype</p>
      <h1>One record.<br/><span className="dim">Two views.</span></h1>
      <p className="document-lead">Explore DiaGraph through one synthetic patient, {patient.name}, aged {ageOn(patient.birthDate)}. The patient view explains the record in plain language. The clinician view adds the knowledge graph and a simulated reasoning example.</p>
    </header>
    <div className="view-choices">
      <Link href="/demo/patient" className="view-choice">
        <span className="section-number">01</span>
        <h2>Patient view</h2>
        <p>An overview of {patient.firstName}&apos;s history, the medical records with their original sources, and a health map of how they connect.</p>
        <span className="text-link">Open the patient view <Arrow /></span>
      </Link>
      <Link href="/demo/doctor" className="view-choice">
        <span className="section-number">02</span>
        <h2>Clinician view</h2>
        <p>The longitudinal record, findings to review, a knowledge graph linking the record to medical knowledge, and an example of evidence-based reasoning.</p>
        <span className="text-link">Open the clinician view <Arrow /></span>
      </Link>
    </div>
    <div className="document-sections">
      <section><span className="section-number">i</span><div><h2>What this prototype is</h2><p>A frontend demonstration of the intended experience. The patient, clinicians, practice and every record are fictional and were written by hand. There is no backend, no database and no AI model behind these pages.</p><p>Diagnostic suggestions in the clinician view are a labelled, hand-written example. They are not generated and are not medical advice. Diagnostic reasoning never appears in the patient view.</p></div></section>
    </div>
  </main><Footer/></>;
}
