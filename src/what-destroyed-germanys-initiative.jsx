import React, { useState } from "react";

/* ============================================================
   ANATOMY OF A LOST INITIATIVE
   What actually destroyed Germany's capacity to win.
   Companion to "The Third Reich — Rise, Zenith, Collapse".
   ============================================================ */

const C = {
  bg: "#0b0e14", bone: "#e9e3d3", boneDim: "#b8b09c", boneFaint: "#7d7866",
  reich: "#c8554a", reichE: "#9e2b25", gold: "#d8b24a",
  ger: "#cf4030", us: "#5a94d6", ussr: "#d8b24a", uk: "#8aa0b0",
  struct: "#c98b3a", strat: "#b06a6a", cmd: "#cf7a3a", sys: "#9b8ec9", op: "#6f9bd1",
  line: "#232c39", panel: "#0c0f16",
};

/* ---- production data (sourced; see footer) ---- */
// Aircraft, annual, in thousands of units (1939–45)
const YEARS = [1939, 1940, 1941, 1942, 1943, 1944, 1945];
const AIRCRAFT = {
  Germany: [8.3, 10.8, 11.8, 15.6, 25.5, 39.8, 7.5],
  "United States": [2.1, 6.1, 26.3, 47.8, 85.9, 96.3, 49.8],
  USSR: [10.4, 10.6, 15.7, 25.4, 34.2, 40.2, 20.1],
  "United Kingdom": [7.9, 15.0, 20.1, 23.7, 26.3, 26.5, 12.1],
};
// Allied : Axis great-power GDP ratio (illustrative, after Harrison 1998)
const GDP_RATIO = [1.0, 0.9, 1.8, 2.2, 2.6, 3.1, 3.4];
// 1942 armoured-vehicle output, thousands
const ARMOUR42 = [
  { who: "Germany", v: 6, color: C.ger },
  { who: "United States", v: 24, color: C.us },
  { who: "USSR", v: 24, color: C.ussr },
];

const SERIES_COLORS = { Germany: C.ger, "United States": C.us, USSR: C.ussr, "United Kingdom": C.uk };

/* ---- the causes ---- */
const CAUSES = [
  {
    id: "industry", name: "Allied industrial & economic mass", level: "Structural ceiling",
    levelColor: C.struct, role: "the floor under everything", weight: 100,
    when: "Decisive once the US entered and the USSR survived — 1941–42",
    text: "The deepest cause. Germany's economy could out-build its neighbours — not a coalition of the United States, the Soviet Union and the British Empire. The imbalance was always latent, but it became a realised, crushing advantage only when America fully mobilised and the USSR refused to collapse. By 1942, the year of Stalingrad, the Allies out-produced Germany roughly six-to-one in aircraft, and the US and USSR each out-built it about four-to-one in tanks. No operational brilliance closes a gap like that.",
  },
  {
    id: "overreach", name: "Strategic overextension", level: "Strategic choice",
    levelColor: C.strat, role: "activated the imbalance", weight: 78,
    when: "Built in from 1941; fatal in the 1942 campaign",
    text: "Germany chose to fight Britain, the USSR and the USA at once while garrisoning a continent. The 1942 southern offensive then split its own weight between Stalingrad and the Caucasus oilfields — two diverging objectives for one inadequate force. Overreach turned a structural disadvantage into an operational one: too few troops, too far apart, holding too much.",
  },
  {
    id: "oil", name: "Oil, fuel & logistics", level: "Structural constraint",
    levelColor: C.struct, role: "throttled the machine", weight: 72,
    when: "A hard limit throughout; acute from 1942",
    text: "Germany was chronically fuel-starved — dependent on Romanian wells and synthetic plants while the United States alone pumped most of the world's oil. The entire 1942 drive south was an attempt to seize oil it could not otherwise get. And over Russian distances — the wrong rail gauge, few roads, mud then snow — even won battles outran their own supply. Tanks and aircraft without fuel are scrap metal.",
  },
  {
    id: "manpower", name: "Attrition & the quality collapse", level: "Operational",
    levelColor: C.op, role: "set the pace of decline", weight: 70,
    when: "Bleeding from 1941; on open display at Stalingrad",
    text: "The 1941–42 fighting destroyed the irreplaceable veterans and NCOs who made blitzkrieg work. The Soviet manpower pool was far deeper, and the Red Army learned fast. Germany increasingly rebuilt divisions with green conscripts and leaned on under-equipped Romanian, Hungarian and Italian armies — the very flanks that shattered under Operation Uranus. The Reich never had quantity; now it was losing its quality edge too.",
  },
  {
    id: "command", name: "Hitler's command & the broken staff", level: "Command failure",
    levelColor: C.cmd, role: "turned defeats into annihilations", weight: 82,
    when: "From 1941; decisive 1942 onward",
    text: "This is what converted a losing material position into a sequence of catastrophes. The 'no retreat' orders, the reserves held under Hitler's personal hand, the faith in Göring's airlift fantasy, the contempt for inconvenient intelligence (Stalingrad — then dismissing the 1945 Soviet build-up as 'the greatest bluff since Genghis Khan') turned recoverable setbacks into trapped, destroyed armies. The professional General Staff was sidelined, then purged after the July 1944 plot. Bad odds were made total.",
  },
  {
    id: "polycracy", name: "Corruption & polycratic chaos", level: "Systemic disorder",
    levelColor: C.sys, role: "wasted the thin margin", weight: 55,
    when: "Throughout — worsening to the end",
    text: "The Nazi state was a tangle of rival fiefdoms — Göring, Himmler, Speer, Bormann, the Gauleiters — duplicating effort, hoarding resources and obeying orders selectively. There was no rational central war-planning until Speer's reforms, and even those came late and partial. Plunder and slave labour substituted for efficiency. It lost no single battle on its own — but it squandered the slim margin Germany had.",
  },
];

/* ---- generic axis helpers ---- */
const PX = { x0: 64, x1: 694, y0: 28, y1: 322 };
const xAt = (i) => PX.x0 + (PX.x1 - PX.x0) * (i / (YEARS.length - 1));
const STALINGRAD_X = PX.x0 + (PX.x1 - PX.x0) * (3.55 / (YEARS.length - 1)); // late 1942

function polyline(arr, yMax) {
  const yAt = (v) => PX.y1 - (PX.y1 - PX.y0) * (v / yMax);
  return arr.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
}

function Chart({ metric }) {
  const yMaxAir = 100, yMaxGdp = 4;
  const yAtAir = (v) => PX.y1 - (PX.y1 - PX.y0) * (v / yMaxAir);
  const yAtGdp = (v) => PX.y1 - (PX.y1 - PX.y0) * (v / yMaxGdp);

  return (
    <svg viewBox="0 0 720 360" className="li-svg" preserveAspectRatio="xMidYMid meet">
      {/* grid + axes */}
      {metric !== "armour" && (
        <g>
          {(metric === "aircraft" ? [0, 20, 40, 60, 80, 100] : [0, 1, 2, 3, 4]).map((g) => {
            const y = metric === "aircraft" ? yAtAir(g) : yAtGdp(g);
            return (
              <g key={"g" + g}>
                <line x1={PX.x0} y1={y} x2={PX.x1} y2={y} stroke={C.line} strokeWidth="1" />
                <text x={PX.x0 - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill={C.boneFaint} fontFamily="'Spline Sans Mono',monospace">
                  {metric === "aircraft" ? g + "k" : g.toFixed(0) + "×"}
                </text>
              </g>
            );
          })}
          {YEARS.map((yr, i) => (
            <text key={"yr" + i} x={xAt(i)} y={PX.y1 + 18} textAnchor="middle" fontSize="10.5" fill={C.boneDim} fontFamily="'Spline Sans Mono',monospace">{yr}</text>
          ))}
        </g>
      )}

      {/* AIRCRAFT — four lines */}
      {metric === "aircraft" && (
        <g>
          {Object.keys(AIRCRAFT).map((k) => (
            <g key={k}>
              <polyline points={polyline(AIRCRAFT[k], yMaxAir)} fill="none"
                stroke={SERIES_COLORS[k]} strokeWidth={k === "Germany" ? 3.4 : 2}
                strokeLinejoin="round" strokeLinecap="round" opacity={k === "Germany" ? 1 : 0.92} />
              {AIRCRAFT[k].map((v, i) => (
                <circle key={i} cx={xAt(i)} cy={yAtAir(v)} r={k === "Germany" ? 3 : 2.2} fill={SERIES_COLORS[k]} />
              ))}
            </g>
          ))}
          {/* US-alone callout */}
          <text x={xAt(5)} y={yAtAir(96.3) - 9} textAnchor="middle" fontSize="10.5" fill={C.us} fontFamily="'Saira Condensed',sans-serif">USA alone: 96,318</text>
          <text x={xAt(5)} y={yAtAir(39.8) + 16} textAnchor="middle" fontSize="10.5" fill={C.ger} fontFamily="'Saira Condensed',sans-serif">Germany peak: 39,807</text>
        </g>
      )}

      {/* GDP ratio */}
      {metric === "gdp" && (
        <g>
          {/* parity line */}
          <line x1={PX.x0} y1={yAtGdp(1)} x2={PX.x1} y2={yAtGdp(1)} stroke={C.boneFaint} strokeWidth="1.2" strokeDasharray="5 4" />
          <text x={PX.x1} y={yAtGdp(1) - 6} textAnchor="end" fontSize="10" fill={C.boneFaint} fontStyle="italic">parity (1×)</text>
          <polyline points={polyline(GDP_RATIO, yMaxGdp)} fill="none" stroke={C.gold} strokeWidth="3.2" strokeLinejoin="round" />
          {GDP_RATIO.map((v, i) => (<circle key={i} cx={xAt(i)} cy={yAtGdp(v)} r="3.2" fill={C.gold} />))}
          {/* below-parity shading note 1940 */}
          <text x={xAt(1)} y={yAtGdp(0.9) + 18} textAnchor="middle" fontSize="10" fill={C.reich} fontFamily="'Saira Condensed',sans-serif">Axis ahead, 1940</text>
          <text x={xAt(5)} y={yAtGdp(3.1) - 10} textAnchor="middle" fontSize="10.5" fill={C.gold} fontFamily="'Saira Condensed',sans-serif">≈3× by 1944</text>
        </g>
      )}

      {/* ARMOUR 1942 bars */}
      {metric === "armour" && (
        <g>
          {ARMOUR42.map((d, i) => {
            const bw = 96, gap = 60, x = 138 + i * (bw + gap);
            const yMax = 30, h = (PX.y1 - PX.y0) * (d.v / yMax), y = PX.y1 - h;
            return (
              <g key={d.who}>
                <rect x={x} y={y} width={bw} height={h} fill={d.color} opacity="0.9" rx="2" />
                <text x={x + bw / 2} y={y - 9} textAnchor="middle" fontSize="16" fill={d.color} fontFamily="'Spline Sans Mono',monospace" fontWeight="600">~{d.v},000</text>
                <text x={x + bw / 2} y={PX.y1 + 18} textAnchor="middle" fontSize="12" fill={C.boneDim} fontFamily="'Saira Condensed',sans-serif">{d.who}</text>
              </g>
            );
          })}
          <line x1={PX.x0} y1={PX.y1} x2={PX.x1} y2={PX.y1} stroke={C.line} strokeWidth="1" />
        </g>
      )}

      {/* Stalingrad marker (line charts only) */}
      {metric !== "armour" && (
        <g>
          <line x1={STALINGRAD_X} y1={PX.y0 - 6} x2={STALINGRAD_X} y2={PX.y1} stroke={C.gold} strokeWidth="1.4" strokeDasharray="3 4" opacity="0.8" />
          <text x={STALINGRAD_X + 5} y={PX.y0 + 4} fontSize="10.5" fill={C.gold} fontFamily="'Saira Condensed',sans-serif">Stalingrad · late 1942</text>
        </g>
      )}
    </svg>
  );
}

const METRICS = [
  { id: "aircraft", label: "Aircraft / year" },
  { id: "armour", label: "Tanks (1942)" },
  { id: "gdp", label: "Economy (GDP ratio)" },
];
const CHART_CAP = {
  aircraft: "Annual military aircraft. From 1942 Germany is out-built by the United States alone — and by the Allied total many times over. Its 1944 surge is real, but it arrives into a sky already owned by someone else.",
  armour: "In 1942 — the year the 6th Army marched to the Volga — the United States and the Soviet Union each produced roughly four times Germany's entire tank output. Across the whole war the Allies built about five tanks for every one the Axis made.",
  gdp: "Allied-to-Axis great-power GDP. The crucial honesty: the edge did not exist in 1939–40 — after France fell the Axis was briefly ahead. It was MADE, by American mobilisation and Soviet survival, and once made it only widened.",
};

export default function App() {
  const [metric, setMetric] = useState("aircraft");
  const [sel, setSel] = useState("industry");
  const cause = CAUSES.find((c) => c.id === sel);

  return (
    <div className="li-root">
      <style>{CSS}</style>

      <header className="li-header">
        <div className="li-kicker">THE THIRD REICH · ANALYSIS</div>
        <h1 className="li-title">WHAT DESTROYED THE INITIATIVE</h1>
        <p className="li-lede">
          Germany's power to choose where the war was fought peaked in 1940 and was gone by 1943. No single thing killed it.
          It died from a <em>structure</em> — an industrial and human imbalance — expressed through a <em>sequence</em> of overreach,
          starvation, attrition and command failure. Here is each suspect, weighed.
        </p>
      </header>

      {/* ===== the structural answer: the production gap ===== */}
      <section className="li-card li-chartcard">
        <div className="li-h2">Had the Allies built something Germany couldn't match?</div>
        <div className="li-toggle">
          {METRICS.map((m) => (
            <button key={m.id} className={"li-tog" + (metric === m.id ? " on" : "")} onClick={() => setMetric(m.id)}>{m.label}</button>
          ))}
        </div>
        <div className="li-chartwrap"><Chart metric={metric} /></div>
        {metric === "aircraft" && (
          <div className="li-legend">
            {Object.keys(AIRCRAFT).map((k) => (
              <span key={k} className="li-leg"><i style={{ background: SERIES_COLORS[k] }} />{k}</span>
            ))}
          </div>
        )}
        <p className="li-chartcap">{CHART_CAP[metric]}</p>
        <p className="li-overy">
          Yet superiority on paper still had to be turned into victory by fighting — which is why, as Richard Overy notes, no rational
          observer in early 1942 would have confidently called the outcome. The material edge set the ceiling; the rest of this page is
          about how Germany was driven into it.
        </p>
      </section>

      {/* ===== the suspects ===== */}
      <section className="li-card">
        <div className="li-h2">The six suspects</div>
        <div className="li-suspects">
          <div className="li-grid">
            {CAUSES.map((c) => (
              <button key={c.id} className={"li-cause" + (sel === c.id ? " on" : "")} onClick={() => setSel(c.id)}
                style={sel === c.id ? { borderColor: c.levelColor } : {}}>
                <span className="li-cause-level" style={{ color: c.levelColor }}>{c.level}</span>
                <span className="li-cause-name">{c.name}</span>
                <span className="li-cause-bar"><i style={{ width: c.weight + "%", background: c.levelColor }} /></span>
                <span className="li-cause-role">{c.role}</span>
              </button>
            ))}
          </div>
          <div className="li-detail" style={{ borderColor: cause.levelColor }}>
            <div className="li-detail-level" style={{ color: cause.levelColor }}>{cause.level}</div>
            <div className="li-detail-name">{cause.name}</div>
            <div className="li-detail-when"><span>WHEN IT BIT</span>{cause.when}</div>
            <p className="li-detail-text">{cause.text}</p>
          </div>
        </div>
        <p className="li-weightnote">Bars rank how decisive each factor was, on the reading below — a judgement, not a measurement. Reasonable historians weight them differently.</p>
      </section>

      {/* ===== synthesis ===== */}
      <section className="li-card li-synth">
        <div className="li-h2">The verdict</div>
        <p>
          No single cause — and that is the point. The <strong style={{ color: C.struct }}>industrial and demographic imbalance</strong> set
          the ceiling: once the United States entered and the Soviet Union survived 1941, no German operational genius could close the gap.
          <strong style={{ color: C.strat }}> Overreach</strong>, <strong style={{ color: C.struct }}>fuel starvation</strong> and the
          <strong style={{ color: C.op }}> erosion of troop quality</strong> set the <em>pace</em> of the decline.
          And <strong style={{ color: C.cmd }}>Hitler's command</strong>, backed by the regime's <strong style={{ color: C.sys }}>polycratic disorder</strong>,
          set its <em>severity</em> — turning defeats a professional army might have survived into encircled, annihilated armies.
        </p>
        <p>
          The honest nuance: none of this was foreordained in 1939. Through 1940 the Axis even held an economic edge. The Allied
          preponderance was <em>made</em> — by American factories and Soviet endurance — not handed down by fate.
        </p>
        <p className="li-kicker-line">
          Stalingrad did not create the imbalance. It was the moment the imbalance became visible — and the initiative, once lost there, never came back.
        </p>
      </section>

      <footer className="li-foot">
        <span>Production figures: aircraft from standard wartime production tables (US 354,750 / USSR 157,261 / UK 131,549 / Germany 119,371 total, 1939–45); armour from HistoryNet & national records; GDP ratio after Mark Harrison, <em>The Economics of World War II</em> (1998). Interpretation draws on Harrison, Broadberry, Overy and Tooze.</span>
        <span>Cause weightings are an interpretive synthesis offered for discussion, not a measured result.</span>
      </footer>
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&family=Spectral:ital,wght@0,400;0,500;1,400&family=Spline+Sans+Mono:wght@400;600&display=swap');
* { box-sizing:border-box; }
.li-root { font-family:'Spectral',Georgia,serif; color:${C.bone}; min-height:100%;
  background:radial-gradient(1100px 560px at 72% -10%, #161d29 0%, transparent 60%), linear-gradient(180deg,#0b0e14,#090b10);
  padding:26px clamp(14px,4vw,52px) 40px; letter-spacing:.1px; max-width:1080px; margin:0 auto; }
.li-header { border-bottom:1px solid ${C.line}; padding-bottom:18px; margin-bottom:20px; }
.li-kicker { font-family:'Spline Sans Mono',monospace; font-size:11px; letter-spacing:3px; color:${C.boneFaint}; }
.li-title { font-family:'Saira Condensed',sans-serif; font-weight:700; font-size:clamp(30px,5vw,54px); letter-spacing:4px;
  margin:4px 0 0; line-height:.96; text-shadow:0 2px 0 #000, 0 0 30px rgba(158,43,37,.22); }
.li-lede { font-size:15px; line-height:1.65; color:${C.boneDim}; max-width:760px; margin:12px 0 0; }
.li-lede em { color:${C.bone}; font-style:italic; }
.li-card { background:linear-gradient(180deg,#131925,#0e131c); border:1px solid ${C.line}; border-radius:7px;
  padding:20px clamp(14px,2.4vw,24px); margin-bottom:18px; box-shadow:0 16px 44px rgba(0,0,0,.4); }
.li-h2 { font-family:'Saira Condensed',sans-serif; font-weight:600; font-size:22px; letter-spacing:.6px; margin:0 0 14px; }
.li-toggle { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:12px; }
.li-tog { background:#141a24; border:1px solid #2b3340; color:${C.boneDim}; padding:7px 14px; border-radius:5px; cursor:pointer;
  font-family:'Saira Condensed',sans-serif; letter-spacing:.8px; font-size:13px; transition:.18s; }
.li-tog:hover { border-color:${C.gold}; color:${C.bone}; }
.li-tog.on { background:${C.gold}; color:#0b0e14; border-color:${C.gold}; font-weight:600; }
.li-chartwrap { background:${C.panel}; border:1px solid ${C.line}; border-radius:6px; padding:10px 8px 4px; }
.li-svg { display:block; width:100%; height:auto; }
.li-legend { display:flex; gap:16px; flex-wrap:wrap; margin-top:10px; }
.li-leg { display:flex; align-items:center; gap:6px; font-size:12px; color:${C.boneDim}; }
.li-leg i { width:13px; height:4px; border-radius:2px; display:inline-block; }
.li-chartcap { font-size:13.5px; line-height:1.6; color:#d2ccbd; margin:12px 0 0; }
.li-overy { font-size:12px; line-height:1.6; color:${C.boneFaint}; font-style:italic; margin:10px 0 0;
  border-left:2px solid #2b3340; padding-left:11px; }
.li-suspects { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.05fr); gap:18px; align-items:start; }
@media (max-width:780px){ .li-suspects{ grid-template-columns:1fr; } }
.li-grid { display:flex; flex-direction:column; gap:8px; }
.li-cause { text-align:left; background:#11161f; border:1px solid #2b3340; border-radius:6px; padding:11px 13px;
  cursor:pointer; display:grid; gap:5px; transition:.15s; }
.li-cause:hover { border-color:#46525f; }
.li-cause.on { background:#1a212d; }
.li-cause-level { font-family:'Spline Sans Mono',monospace; font-size:9.5px; letter-spacing:1.2px; text-transform:uppercase; }
.li-cause-name { font-family:'Saira Condensed',sans-serif; font-weight:600; font-size:16px; letter-spacing:.3px; color:${C.bone}; }
.li-cause-bar { height:5px; background:#1d2531; border-radius:3px; overflow:hidden; }
.li-cause-bar i { display:block; height:100%; border-radius:3px; transition:width .5s ease; }
.li-cause-role { font-size:11.5px; color:${C.boneFaint}; font-style:italic; }
.li-detail { background:${C.panel}; border:1px solid #2b3340; border-left-width:3px; border-radius:6px; padding:16px 17px;
  position:sticky; top:14px; }
.li-detail-level { font-family:'Spline Sans Mono',monospace; font-size:10px; letter-spacing:1.5px; text-transform:uppercase; }
.li-detail-name { font-family:'Saira Condensed',sans-serif; font-weight:700; font-size:21px; letter-spacing:.4px; margin:3px 0 10px; }
.li-detail-when { font-size:12px; color:${C.boneDim}; margin-bottom:11px; }
.li-detail-when span { display:block; font-family:'Spline Sans Mono',monospace; font-size:9px; letter-spacing:1.5px; color:${C.boneFaint}; margin-bottom:2px; }
.li-detail-text { font-size:14px; line-height:1.68; color:#d8d1c1; margin:0; }
.li-weightnote { font-size:11px; color:${C.boneFaint}; font-style:italic; margin:14px 0 0; }
.li-synth p { font-size:14.5px; line-height:1.7; color:#d8d1c1; margin:0 0 12px; }
.li-synth strong { font-weight:600; }
.li-kicker-line { font-family:'Spectral',serif; font-style:italic; font-size:16px !important; color:${C.bone} !important;
  border-top:1px solid ${C.line}; padding-top:14px; margin-top:4px !important; }
.li-foot { display:flex; flex-direction:column; gap:6px; font-size:10.5px; line-height:1.5; color:${C.boneFaint};
  border-top:1px solid ${C.line}; padding-top:14px; }
.li-foot em { font-style:italic; color:${C.boneDim}; }
`;
