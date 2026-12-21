"use client";

import { useEffect, useState } from "react";

export function LiveClock({
  className = "",
  prefix = "BLR, IN",
}: {
  className?: string;
  prefix?: string;
}) {
  const [time, setTime] = useState("--:--:--");

  useEffect(() => {
    const update = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now);
        setTime(formatted);
      } catch {
        setTime(new Date().toTimeString().slice(0, 8));
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix ? `${prefix} · ` : ""}
      {time} IST
    </span>
  );
}
