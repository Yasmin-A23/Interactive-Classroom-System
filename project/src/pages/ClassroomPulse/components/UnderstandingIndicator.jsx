import React from "react";
import AnimatedNumber from "./AnimatedNumber";

export default function UnderstandingIndicator({ metrics }) {
  return <section className="classroom-pulse-panel classroom-pulse-understanding">
    <div className="classroom-pulse-panel-heading"><div><span className="classroom-pulse-eyebrow">CLASSROOM PULSE</span><h2>Overall understanding</h2></div><span className="classroom-pulse-understanding-dot" style={{background:metrics.status.color}} /></div>
    <div className="classroom-pulse-understanding-score" style={{color:metrics.status.color}}>
      
    {metrics.total === 0 ? (
  "N/A"
) : (
  <>
    <AnimatedNumber
      value={metrics.understanding}
      decimals={1}
    />
    <span>%</span>
  </>
)}
      </div>
    <div className="classroom-pulse-understanding-track"><i style={{width:`${metrics.understanding}%`,background:metrics.status.color}} /></div>
    <strong className="classroom-pulse-understanding-status" style={{color:metrics.status.color}}>{metrics.status.label}</strong>
    <p>{metrics.status.recommendation}</p>
  </section>;
}
