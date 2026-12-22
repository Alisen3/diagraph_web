"use client";

import { useState } from "react";
import { Arrow } from "./site-chrome";

// The DiaGraph app's fictional demo patient. Findings and scores are saved from a run of the app
// (`python -m diagraph.api.demo --world graph`, commit 88930b2); the wording is ours. Nothing is computed here.
const FINDINGS = [
  { name: "Arachnodactyly", short: "Long, slender fingers", plain: "Long, slender fingers (arachnodactyly)" },
  { name: "Ectopia lentis", short: "Displaced eye lens", plain: "Displaced eye lens (ectopia lentis)" },
  { name: "Aortic root aneurysm", short: "Aortic root aneurysm", plain: "A bulge in the wall of the root of the large artery that carries blood away from the heart (aortic root aneurysm)" },
  { name: "Tall stature", short: "Increased body height", plain: "Increased body height (tall stature)" },
];
const ABSENT = { name: "No intellectual disability", plain: "Checked and ruled out: intellectual disability" };
const MARFAN = "Marfan syndrome", LIPO = "Progeroid and marfanoid aspect-lipodystrophy syndrome", CCA = "Congenital contractural arachnodactyly";
type Answer = "none" | "yes" | "no";
const RANKING: Record<Answer, [string, number][]> = {
  none: [[MARFAN, 24], [LIPO, 21], [CCA, 5.9]],
  yes: [[MARFAN, 52], ["Loeys-Dietz syndrome", 0.9], [LIPO, 0.6]],
  no: [[LIPO, 35], [CCA, 9.9], [MARFAN, 4.4]],
};
const LOG = {
  grant: "Ayşe gave Dr Kaya access.",
  revoke: "Ayşe stopped Dr Kaya’s access.",
  refused: "Dr Kaya tried to open Ayşe’s record without access, and was refused.",
  read: "Dr Kaya looked at Ayşe’s record to help with a diagnosis.",
};
const TARGET = [272, 150];

export default function CaseDemo() {
  const [view, setView] = useState<"patient" | "doctor">("patient");
  const [access, setAccess] = useState(false);
  const [answer, setAnswer] = useState<Answer>("none");
  const [log, setLog] = useState<(keyof typeof LOG)[]>([]);
  const doctor = view === "doctor";
  const locked = doctor && !access;
  const record = (event: keyof typeof LOG) => setLog(items => items[0] === event ? items : [event, ...items]);
  const open = (next: typeof view) => {
    if (next === view) return;
    setView(next);
    if (next === "doctor") record(access ? "read" : "refused");
  };
  const toggleAccess = () => { record(access ? "revoke" : "grant"); setAccess(!access); setAnswer("none"); };
  const reset = () => { setView("patient"); setAccess(false); setAnswer("none"); setLog([]); };
  const nodes = [
    ...FINDINGS.map(f => ({ label: doctor ? f.name : f.short, absent: false })),
    ...(doctor && answer !== "none" ? [{ label: "Chronic fatigue", absent: answer === "no" }] : []),
  ];

  return <div className="walkthrough">
    <div className="walkthrough-bar"><span className="example-label"><span/> Example walkthrough</span><span>Fictional patient · Scores saved from the DiaGraph prototype</span></div>
    <div className="walkthrough-grid">
      <div className="walkthrough-timeline">
        <p className="visual-label">{doctor ? "Evidence" : "Ayşe’s record"}</p>
        {locked ? <p className="locked-note">Nothing to show. Ayşe has not shared this record.</p> : <>
          <ul key={view} className="swap">
            {FINDINGS.map(f => <li key={f.name}>{doctor ? f.name : f.plain}</li>)}
            <li className={doctor ? "absent" : ""}>{doctor ? ABSENT.name : ABSENT.plain}</li>
            {doctor && answer !== "none" && <li className={`current${answer === "no" ? " absent" : ""}`}>{answer === "no" ? "No chronic fatigue" : "Chronic fatigue"}<small>Asked this visit, not stored</small></li>}
          </ul>
          <p className="record-source">Source: genetics clinic letter</p>
        </>}
      </div>

      <div className="walkthrough-graph">
        <p className="visual-label">{doctor ? "Evidence paths" : "The connected record"}</p>
        <svg viewBox="0 0 330 300" role="img" aria-label={locked ? "The record is locked" : doctor ? `Findings linked to ${MARFAN}: ${nodes.map(n => n.absent ? `no ${n.label.toLowerCase()}` : n.label).join(", ")}` : "Four findings connected to one record"}>
          {nodes.map(({ label, absent }, i) => {
            const y = 40 + i * (220 / (nodes.length - 1));
            return <g key={i} className={locked ? "record-pending" : absent ? "record-absent" : ""}>
              <path d={`M154 ${y} C210 ${y} 210 ${TARGET[1]} ${TARGET[0]} ${TARGET[1]}`} pathLength={1}/>
              <circle cx="148" cy={y} r="6"/>
              {!locked && <text className="record-name" x="134" y={y + 4}>{label}</text>}
            </g>;
          })}
          <circle className="timeline-core" cx={TARGET[0]} cy={TARGET[1]} r="16"/>
          <text className="timeline-core-text" x={TARGET[0]} y={TARGET[1] + 60}>{locked ? "Locked" : doctor ? MARFAN : "Ayşe’s record"}</text>
        </svg>
        <p>{locked ? "Access starts with the patient." : doctor ? "Each line is a connection in the medical graph." : "Each finding keeps its source."}</p>
      </div>

      <div className="walkthrough-reader">
        <div className="view-switch" role="group" aria-label="Choose the example view"><button aria-pressed={!doctor} onClick={() => open("patient")}>Ayşe’s view</button><button aria-pressed={doctor} onClick={() => open("doctor")}>Dr Kaya’s view</button></div>
        <div className="reader-copy" aria-live="polite"><div key={`${view}-${access}-${answer}`} className="swap">
          {!doctor && <>
            <p className="visual-label">Who can see Ayşe’s record</p>
            <p>{access ? "Dr Kaya can read Ayşe’s record for one day. Ayşe can stop access at any time." : "No doctor can see Ayşe’s record."}</p>
            <div className="review-question"><span>Who looked at Ayşe’s record</span>{log.length ? <ul className="access-log">{log.slice(0, 4).map((event, i) => <li key={log.length - i}>{LOG[event]}</li>)}</ul> : <p>Nobody has looked at Ayşe’s record yet.</p>}</div>
          </>}
          {locked && <>
            <p className="visual-label">No access</p>
            <p>Dr Kaya can’t open this record until Ayşe gives access. The attempt is logged for her to see.</p>
          </>}
          {doctor && access && <>
            <p className="visual-label">Diagnoses to consider</p>
            <ol className="ranking">{RANKING[answer].map(([name, score]) => <li key={name}><span>{name}</span><b>{score}%</b><i style={{ width: `${score}%` }}/></li>)}</ol>
            <div className="review-question"><span>{answer === "none" ? "Ask next" : "Why the ranking changed"}</span>
              {answer === "none" ? <><p>Does Ayşe have chronic fatigue?</p><small>DiaGraph suggests questions whose answers could change the ranking most. Dr Kaya asks Ayşe, then enters the answer here.</small><div className="answers"><button onClick={() => setAnswer("yes")}>Yes</button><button onClick={() => setAnswer("no")}>No</button></div></>
                : <><p>{answer === "yes" ? "Chronic fatigue is very frequent in Marfan syndrome, so a “yes” makes it more likely." : "Chronic fatigue is very frequent in Marfan syndrome, so a “no” makes it less likely. Dr Kaya decides how much that answer is worth."}</p><div className="answers"><button onClick={() => setAnswer("none")}>Change answer</button></div></>}
            </div>
          </>}
        </div></div>
      </div>
    </div>
    <div className="walkthrough-controls">
      {doctor
        ? <button className="pill" onClick={() => open("patient")}>Return to Ayşe’s view <Arrow/></button>
        : access ? <button className="pill" onClick={() => open("doctor")}>Open Dr Kaya’s view <Arrow/></button>
        : <button className="pill" onClick={toggleAccess}>Give Dr Kaya access <Arrow/></button>}
      {!doctor && access && <button className="ghost" onClick={toggleAccess}>Stop access</button>}
      <button className="ghost" disabled={!log.length} onClick={reset}>Start over</button>
      <span>Decision support for a clinician. Not a diagnosis.</span>
    </div>
  </div>;
}
