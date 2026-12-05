import React from "react";
import AnimatedNumber from "./AnimatedNumber";

function DonutChart({ metrics }) {
  const radius = 66, circumference = 2 * Math.PI * radius;
  let offset = 0;
  return <div className="classroom-pulse-donut-wrap"><svg viewBox="0 0 180 180" role="img" aria-label="Donut chart of feedback distribution">
    <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(148,163,184,.13)" strokeWidth="22" />
    {metrics.categories.map((item) => {
      const length = metrics.total ? (item.count / metrics.total) * circumference : 0;
      const node = <circle key={item.key} cx="90" cy="90" r={radius} fill="none" stroke={item.color} strokeWidth="22" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} transform="rotate(-90 90 90)" className="classroom-pulse-donut-segment" />;
      offset += length;
      return node;
    })}
    <text x="90" y="84" textAnchor="middle" className="classroom-pulse-donut-total">{metrics.total}</text><text x="90" y="104" textAnchor="middle" className="classroom-pulse-donut-caption">RESPONSES</text>
  </svg></div>;
}

export default function AnalyticsDashboard({
  metrics,
  active = false,
  completed = false
}) {
return <section className="classroom-pulse-panel classroom-pulse-analytics">
    <div className="classroom-pulse-panel-heading"><div><span className="classroom-pulse-eyebrow">LIVE INSIGHTS</span><h2>Classroom analytics</h2></div>
    
<span
  className="classroom-pulse-live-label"
  style={{
    color: completed
      ? "#67e8f9"
      : active
      ? "#22c55e"
      : "#94a3b8"
  }}
>
  {completed
    ? "COMPLETED"
    : active
    ? "LIVE"
    : "STANDBY"}
</span>    
    </div>
    <div className="classroom-pulse-stat-grid"><div className="classroom-pulse-stat-main"><span>Total responses</span><strong><AnimatedNumber value={metrics.total} /></strong></div>{metrics.categories.map((item) => <div className="classroom-pulse-stat" key={item.key}><span><i style={{background:item.color}} />{item.title}</span><strong><AnimatedNumber value={item.count} /></strong><small><AnimatedNumber value={item.percentage} decimals={1} suffix="%" /></small></div>)}</div>
    <div className="classroom-pulse-chart-grid">
      <div className="classroom-pulse-chart-card"><h3>Response distribution</h3><DonutChart metrics={metrics} /><div className="classroom-pulse-legend">{metrics.categories.map((item) => <span key={item.key}><i style={{background:item.color}} />{item.title} <b><AnimatedNumber value={item.percentage} decimals={1} suffix="%" /></b></span>)}</div></div>
      <div className="classroom-pulse-chart-card"><h3>Category comparison</h3><div className="classroom-pulse-bars">{metrics.categories.map((item) => <div className="classroom-pulse-bar-row" key={item.key}><div className="classroom-pulse-bar-label"><span>{item.title}</span><strong><AnimatedNumber value={item.count} /></strong></div><div className="classroom-pulse-bar-track"><i style={{width:`${item.percentage}%`,background:item.color}} /></div><small><AnimatedNumber value={item.percentage} decimals={1} suffix="%" /></small></div>)}</div></div>
    </div>
  </section>;
}
