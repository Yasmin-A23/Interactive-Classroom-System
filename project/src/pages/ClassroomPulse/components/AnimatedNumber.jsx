import React, { useEffect, useState } from "react";

export default function AnimatedNumber({ value, decimals = 0, suffix = "" }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const start = shown;
    const distance = value - start;
    const startedAt = Date.now();
    const duration = 420;
    const timer = window.setInterval(() => {
      const progress = Math.min((Date.now() - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(start + distance * eased);
      if (progress >= 1) {
        window.clearInterval(timer);
        setShown(value);
      }
    }, 16);
    return () => window.clearInterval(timer);
    // The animation restarts only when the target value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{shown.toFixed(decimals)}{suffix}</>;
}
