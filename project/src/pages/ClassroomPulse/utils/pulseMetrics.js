export const FEEDBACK_CATEGORIES = [
  { key: "understand", title: "I Understand", description: "I understand the lesson clearly.", color: "#22c55e", soft: "rgba(34,197,94,.13)", icon: "✓" },
  { key: "clarification", title: "Need Clarification", description: "I understand some parts but need further explanation.", color: "#facc15", soft: "rgba(250,204,21,.13)", icon: "?" },
  { key: "confused", title: "I’m Confused", description: "I am having difficulty understanding the topic.", color: "#ef4444", soft: "rgba(239,68,68,.13)", icon: "!" }
];

export const emptyCounts = () => ({ understand: 0, clarification: 0, confused: 0 });

export function getPulseMetrics(counts) {
  const total = FEEDBACK_CATEGORIES.reduce((sum, item) => sum + counts[item.key], 0);
  const rawPercentages = FEEDBACK_CATEGORIES.map((item) => total ? (counts[item.key] / total) * 100 : 0);
  // Largest-remainder rounding keeps displayed category percentages at exactly 100.0%.
  let displayedTenths = [0, 0, 0];
  if (total) {
    const tenths = rawPercentages.map((value) => value * 10);
    displayedTenths = tenths.map((value) => Math.floor(value));
    let remaining = 1000 - displayedTenths.reduce((sum, value) => sum + value, 0);
    const order = tenths.map((value, index) => ({ index, fraction: value - Math.floor(value) }))
      .sort((a, b) => b.fraction - a.fraction);
    for (let i = 0; i < remaining; i += 1) displayedTenths[order[i % order.length].index] += 1;
  }
  const categories = FEEDBACK_CATEGORIES.map((item, index) => ({
    ...item,
    count: counts[item.key],
    percentage: displayedTenths[index] / 10
  }));
  const understanding = total
  ? (counts.understand / total) * 100
  : 0;

let status;

if (total === 0) {
  status = {
    label: "Waiting for Responses",
    color: "#94a3b8",
    recommendation:
      "Not enough feedback to evaluate classroom understanding yet."
  };
}
else if (understanding >= 80) {
  status = {
    label: "Great Progress",
    color: "#22c55e",
    recommendation:
      "Students are following the lesson well. Keep building on this momentum."
  };
}
else if (understanding >= 50) {
  status = {
    label: "Consider Reviewing",
    color: "#facc15",
    recommendation:
      "Pause briefly and revisit the key points before moving forward."
  };
}
else {
  status = {
    label: "More Explanation Needed",
    color: "#ef4444",
    recommendation:
      "Re-explain the topic using another example, then check understanding again."
  };
}
  
  const highest = Math.max(...categories.map((item) => item.count));
  const leaders = total ? categories.filter((item) => item.count === highest) : [];
  return { total, categories, understanding, status, mostCommon: leaders.length > 1 ? `Tied: ${leaders.map((item) => item.title).join(" and ")}` : leaders[0]?.title || "No responses yet" };
}
