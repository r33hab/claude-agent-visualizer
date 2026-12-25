import { useId } from "react";
import type { AgentState } from "./types/agent";

const colors = {
  coder: "#60baff",
  reviewer: "#ffb36b",
  coordinator: "#ab8aff",
  tester: "#6ae4b9",
  security: "#ff799c",
  researcher: "#58dee8",
  devops: "#ffce60",
  designer: "#ea8eff",
  planner: "#91a8ff",
  debugger: "#bcdf74",
};
const glyph = {
  coder: "</>",
  reviewer: "✓",
  coordinator: "✦",
  tester: "⚗",
  security: "◆",
  researcher: "◎",
  devops: "↑",
  designer: "✎",
  planner: "≡",
  debugger: "+",
};
export function Bot({ agent }: { agent: AgentState }) {
  const id = useId().replace(/:/g, "");
  const color = colors[agent.category] || "#8fcfff";
  const lead = agent.category === "coordinator";
  const shell = "url(#" + id + ")";
  return (
    <svg className={"bot " + agent.status} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id={id} x2=".25" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".33" stopColor={color} />
          <stop offset=".8" stopColor={color} />
          <stop offset="1" stopColor="#37375a" />
        </linearGradient>
        <linearGradient id={id + "v"} x2="0" y2="1">
          <stop stopColor="#353c57" />
          <stop offset="1" stopColor="#090c17" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="92" rx="31" ry="5" fill={color} opacity=".17" />
      <g className="float">
        <g fill={shell} stroke="#121522" strokeWidth="2">
          <rect x="32" y="74" width="15" height="15" rx="6" />
          <rect x="53" y="74" width="15" height="15" rx="6" />
          <rect x="29" y="51" width="42" height="30" rx="14" />
          <rect
            x="16"
            y="56"
            width="13"
            height="22"
            rx="7"
            transform="rotate(18 22 67)"
          />
          <rect
            x="71"
            y="56"
            width="13"
            height="22"
            rx="7"
            transform="rotate(-18 77 67)"
          />
          <path d="M50 20V9" stroke={color} strokeWidth="3" />
          {lead ? (
            <path d="M35 16L31 3L43 9L50 1L57 9L69 3L65 16Z" fill="#ffda83" />
          ) : (
            <circle cx="50" cy="8" r="5" />
          )}
          <rect x="9" y="29" width="82" height="21" rx="8" />
          <rect x="15" y="14" width="70" height="45" rx={lead ? 15 : 21} />
          <rect
            x="22"
            y="22"
            width="56"
            height="31"
            rx="14"
            fill={"url(#" + id + "v)"}
            stroke="#202333"
          />
        </g>
        <g
          fill={color}
          style={{ filter: "drop-shadow(0 0 4px " + color + ")" }}
        >
          {[38, 62].map((x) => (
            <rect
              key={x}
              x={x - 3}
              y="31"
              width="6"
              height={agent.status === "idle" ? 3 : 12}
              rx="3"
            />
          ))}
        </g>
        <path
          d="M47 42Q50 45 53 42"
          stroke={color}
          fill="none"
          strokeWidth="1.6"
        />
        <text
          x="50"
          y="74"
          textAnchor="middle"
          fontWeight="900"
          fontSize="14"
          fill="#171c30"
        >
          {glyph[agent.category]}
        </text>
      </g>
    </svg>
  );
}
