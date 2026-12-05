import React from "react";
import { FEEDBACK_CATEGORIES } from "../utils/pulseMetrics";

export default function FeedbackCards({ metrics, active, onRespond }) {
  return <section className="classroom-pulse-feedback-section">
    <div className="classroom-pulse-section-heading"><div><span className="classroom-pulse-eyebrow">STUDENT CHECK-IN</span><h2>How is everyone feeling?</h2><p>Use Demo Mode to add sample student responses to this session.</p></div><span className="classroom-pulse-demo-tag">● DEMO MODE</span></div>
    <div className="classroom-pulse-feedback-grid">{FEEDBACK_CATEGORIES.map((item) => {
      const value = metrics.categories.find((c) => c.key === item.key);
      return <article className={`classroom-pulse-feedback-card classroom-pulse-feedback-${item.key}`} key={item.key}>
        <div className="classroom-pulse-feedback-top"><span className="classroom-pulse-feedback-icon">{item.icon}</span><span className="classroom-pulse-count">{value.count} responses</span></div>
        <h3>{item.title}</h3><p>{item.description}</p>
        <div className="classroom-pulse-card-bottom"><strong>{value.percentage.toFixed(1)}%</strong><button disabled={!active} onClick={() => onRespond(item.key)}>{active ? "＋ Add demo response" : "Session inactive"}</button></div>
      </article>;
    })}</div>
  </section>;
}
