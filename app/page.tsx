import type { CSSProperties } from "react";
import Link from "next/link";
import ParticleScene from "./particle-scene";
import AgentGraph from "./agent-graph";
import CaseDemo from "./case-demo";
import { RevealObserver, TeamCarousel } from "./motion";
import { Arrow, Header, Footer } from "./site-chrome";
import { TEAM, KNOWLEDGE, TERMS, CODES, DATASETS } from "./project-data";

const RESULTS = [
  ["Ranking", "Tested on published rare-disease cases, checking how high the confirmed diagnosis appears in the list."],
  ["Reading", "Tested on generated clinical notes with known answers, including findings that were ruled out."],
  ["Evidence", "Each path is checked against the medical graph. Specialist panel claims without a real path are removed."],
  ["Still to test", "Common diseases, clinician review of new connections, and how well patients understand their view."],
];

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => <span key={i}><span className="w" style={{ "--i": i } as CSSProperties}><span>{word}</span></span>{" "}</span>);
}

export default function Home() {
  return <>
    <RevealObserver />
    <ParticleScene />
    <Header />
    <main>
      <section className="wrap hero" data-scene="hero" aria-labelledby="hero-title">
        <div className="hero-copy reveal">
          <p className="label">Connected health intelligence</p>
          <h1 id="hero-title"><Words text="Your health." /><br/><span className="dim"><Words text="In context." /></span></h1>
          <p className="body hero-description">One connected health record. A clearer history for patients. Evidence-backed reasoning for doctors.</p>
          <a className="pill" href="#walkthrough">See an example <Arrow /></a>
        </div>
        <div className="hero-art"><div className="scene-slot" data-visual="brain" aria-hidden="true"/><p className="art-caption"><span className="status-dot"/> One causal medical knowledge graph</p></div>
        <a className="scroll-cue" href="#intro">Discover the connection <span aria-hidden="true">↓</span></a>
      </section>

      <section id="intro" data-scene="intro" className="wrap intro-section">
        <p className="label reveal fade">The whole picture matters</p>
        <div className="intro-grid"><h2 className="reveal"><Words text="Health happens over time. Records should connect." /></h2><div className="reveal fade"><p className="body">Visits, results and prescriptions are scattered across systems and years. DiaGraph brings them into one history, linking each finding to its source and to established medical knowledge.</p></div></div>
      </section>

      <section id="walkthrough" data-scene="case" className="wrap walkthrough-section">
        <div className="section-heading reveal"><p className="label">See the idea in action</p><h2><Words text="One record. Shared by choice." /></h2><p className="body">Ayşe is a fictional patient. Give her doctor access, see which diagnoses the evidence points to, then answer a question and watch the ranking change.</p></div>
        <CaseDemo />
      </section>

      <section id="patients" data-scene="patients" className="wrap product-section">
        <div className="scene-slot" data-visual="body" aria-hidden="true"/>
        <div className="block reveal"><p className="label">For patients</p><h2><Words text="Understand your own story." /></h2><p className="body">Read your record in plain language and see where each statement comes from.</p><p className="body">You choose which doctor can see it, and for how long. Stop access at any time, and check who has looked. Ranked diagnoses appear only in the doctor&apos;s view.</p></div>
      </section>

      <section id="clinicians" data-scene="clinicians" className="wrap product-section">
        <div className="block reveal"><p className="label">For doctors</p><h2><Words text="More context. Clearer reasoning." /></h2><p className="body">See possible diagnoses ranked by how well they explain the patient&apos;s findings, with the evidence path behind each one. DiaGraph also suggests which question would help most next.</p><p className="body">Open the case graph to see why two things are connected and which source says so. You bring the clinical judgment.</p></div>
        <div className="scene-slot" data-visual="graph" aria-hidden="true"/>
      </section>

      <section id="how" data-scene="how" className="wrap agents-section">
        <div className="agent-intro"><div className="section-heading reveal"><p className="label">How it works</p><h2><Words text="From scattered records to clear evidence." /></h2><p className="body">DiaGraph reads a record, connects it to a sourced medical graph and ranks what could explain it. A panel of AI specialists that debates each case is also in the prototype. It is still experimental.</p></div><div className="scene-slot" data-visual="graph" aria-hidden="true"/></div>
        <AgentGraph />
        <div className="source-strip"><p className="label">Where the graph’s connections come from</p><div className="source-links">{KNOWLEDGE.map(([name,url])=><a key={name} href={url} target="_blank" rel="noreferrer">{name}<Arrow diagonal /></a>)}</div>{([["Starting list of terms from",TERMS],["Linked to codes from",CODES],["Tested with",DATASETS]] as const).map(([label,items])=><div className="dataset-row" key={label}><span>{label}</span>{items.map(([name,url])=><a key={name} href={url} target="_blank" rel="noreferrer">{name}<Arrow diagonal /></a>)}</div>)}</div>
      </section>

      <section id="research" data-scene="measure" className="wrap research-section">
        <div className="intro-grid"><div className="block reveal"><p className="label">Results so far</p><h2><Words text="Trust is something you test." /></h2></div><p className="body reveal fade">We test each part of the prototype separately. These are early research tests, not a measure of clinical accuracy, and some work is still ahead.</p></div>
        <dl className="metrics">{RESULTS.map(([name,text],i)=><div key={name}><span className="metric-index">0{i+1}</span><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      </section>

      <section id="team" data-scene="team" className="wrap team-section"><div className="section-heading reveal"><p className="label">The people behind DiaGraph</p><h2><Words text="Built with a shared purpose." /></h2></div><TeamCarousel people={TEAM}/></section>

      <section className="wrap closing" data-scene="closing"><div className="closing-copy reveal"><p className="label">One record. Two perspectives.</p><h2><Words text="A better understanding" /><br/><span className="dim"><Words text="starts with connection." /></span></h2><div className="closing-links"><Link className="pill" href="/project">Follow the project <Arrow /></Link><Link className="text-link" href="/privacy">Our approach to privacy <Arrow /></Link></div></div><div className="scene-slot" data-visual="brain" aria-hidden="true"/></section>
    </main>
    <Footer />
  </>;
}
