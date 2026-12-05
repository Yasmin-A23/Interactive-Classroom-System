import React from "react";
import AnalyticsDashboard from "./AnalyticsDashboard";
import AnimatedNumber from "./AnimatedNumber";

export default function SessionSummary({
  session, metrics, onNew
}) {
  if (!session) return null;
  return <section className="classroom-pulse-summary">
    <div className="classroom-pulse-summary-heading"><div><span className="classroom-pulse-eyebrow">SESSION COMPLETE</span><h2>Final session summary</h2><p>{session.course} · {session.lecture}</p></div><span className="classroom-pulse-status is-ended"><i /> SESSION ENDED</span></div>
    <div className="classroom-pulse-summary-stats"><div><span>Total responses</span><strong><AnimatedNumber value={metrics.total} /></strong></div><div><span>Most common feedback</span><strong>{metrics.mostCommon}</strong></div><div><span>Final understanding</span><strong><AnimatedNumber value={metrics.understanding} decimals={1} suffix="%" /></strong><small>{metrics.status.label}</small></div></div>
    <div className="classroom-pulse-summary-categories">{metrics.categories.map((item) => <div key={item.key}><i style={{background:item.color}} /><span>{item.title}</span><strong><AnimatedNumber value={item.count} /></strong><small></small>{metrics.total === 0 ? (
  "N/A"
) : (
  <AnimatedNumber
    value={metrics.understanding}
    decimals={1}
    suffix="%"
  />
)}</div>)}</div>
<AnalyticsDashboard
  metrics={metrics}
  completed={true}
/>    <div className="classroom-pulse-summary-actions">

      
      <button className="classroom-pulse-btn primary" onClick={onNew}>＋ Start New Session</button>
    </div>
  </section>;
}
