import { lazy, Suspense } from "react";
const Office = lazy(() => import("./office/Office"));
const office = location.search !== "?map";
import { useState, useEffect } from "react";
import { useAgentData } from "./hooks/useAgentData";
import type { AgentState, InteractionEvent } from "./types/agent";
import { Bot } from "./Bot";
import "./studio.css";

import { Chat } from "./Chat";
const spots = [
  [0.5, 0.5],
  [0.5, 0.15],
  [0.83, 0.2],
  [0.84, 0.52],
  [0.71, 0.84],
  [0.29, 0.84],
  [0.16, 0.52],
  [0.17, 0.2],
];
function network(list: AgentState[], events: InteractionEvent[], now: number) {
  const points = new Map(
    list.map((a, i) => {
      const [x, y] =
        list.length <= 8
          ? spots[i]
          : [
              ((i % 4) + 0.5) / 4,
              (Math.floor(i / 4) + 0.5) / Math.ceil(list.length / 4),
            ];
      return [a.id, { x, y }];
    }),
  );
  const edges = new Map<
    string,
    { from: string; to: string; event?: InteractionEvent }
  >();
  function add(from: string, to: string, event?: InteractionEvent) {
    if (from !== to && points.has(from) && points.has(to))
      edges.set(JSON.stringify([from, to]), { from, to, event });
  }
  for (const a of list) {
    a.dependencies.forEach((id) => add(id, a.id));
    a.dependents.forEach((id) => add(a.id, id));
  }
  for (const e of [...events].reverse())
    if (now - e.timestamp < 12000) add(e.sourceAgentId, e.targetAgentId, e);
  return { points, edges: [...edges.values()] };
}
const label = (e: InteractionEvent) => e.type.replaceAll("_", " ");
export function Studio() {
  const live = useAgentData(true);
  const [snapshot, freeze] = useState<typeof live>();
  const data = snapshot ?? live;
  const [selected, select] = useState("");
  const [zoom, scale] = useState(1);
  const [query, search] = useState("");
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (snapshot) return;
    const timer = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(timer);
  }, [snapshot]);
  const list = [...data.agents.values()].sort(
    (a, b) =>
      Number(b.category === "coordinator") -
      Number(a.category === "coordinator"),
  );
  const agent = data.agents.get(selected);
  const events = data.interactions.filter((e) => e.type !== "heartbeat");
  const history = events.filter(
    (e) => !agent || [e.sourceAgentId, e.targetAgentId].includes(agent.id),
  );
  const { points, edges } = network(list, events, now);
  const name = (id: string) => data.agents.get(id)?.name ?? id;
  const matches = (a: AgentState) =>
    [a.name, a.category, a.taskDescription, a.id]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase());
  const size = list.length > 8 ? Math.ceil(list.length / 4) * 210 : 630;
  return (
    <main
      className={office ? "studio officeMode" : "studio"}
      onKeyDown={(e) => {
        if (e.key === "Escape") select("");
      }}
    >
      <header>
        <strong>
          <svg width="29" height="29" viewBox="0 0 30 30" fill="#ac95ff">
            <path d="M1 9L15 1L29 9L15 17Z" />
            <path d="M1 15L5 13L15 19L25 13L29 15L15 23Z" opacity=".75" />
            <path d="M1 21L5 19L15 25L25 19L29 21L15 29Z" opacity=".45" />
          </svg>
          DevStage
        </strong>
        <span className="badge">
          {live.mode === "mock" ? "Demo workflow" : live.mode || "Connecting"}
        </span>
        <span className="spacer" />
        <span className="connection">
          <i className={live.connected ? "active" : "error"} />
          {live.connected ? "Connected" : "Reconnecting"}
        </span>
        <a href={office ? "?map" : "?"}>{office ? "Workflow map" : "Office"}</a>
      </header>
      <section className="workspace">
        <div className="toolbar">
          <h1>{office ? "Office" : "Workflow map"}</h1>
          <small>{list.length} agents</small>
          <span className="spacer" />
          <input
            type="search"
            aria-label="Find agent"
            placeholder="Find agent…"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") select(list.find(matches)?.id ?? "");
            }}
          />
          <button onClick={() => freeze(snapshot ? undefined : live)}>
            {snapshot ? "▶ Resume" : "Ⅱ Pause view"}
          </button>
        </div>
        {office ? (
          <Suspense fallback={<p>Opening office…</p>}>
            <Office
              list={list}
              selected={selected}
              select={select}
              paused={!!snapshot}
              events={events}
              matches={matches}
            />
          </Suspense>
        ) : (
          <>
            <div className="viewport">
              <div
                className="map"
                style={{
                  minWidth: 760 * zoom,
                  minHeight: size * zoom,
                  width: zoom * 100 + "%",
                  height: zoom * 100 + "%",
                }}
              >
                <svg className="links" width="100%" height="100%">
                  {edges.map(({ from, to, event }) => {
                    const a = points.get(from)!,
                      b = points.get(to)!;
                    const x = (t: number) =>
                        (a.x + (b.x - a.x) * t) * 100 + "%",
                      y = (t: number) => (a.y + (b.y - a.y) * t) * 100 + "%";
                    const color = event
                      ? event.type === "error_escalation"
                        ? "#ff798f"
                        : "#af94ff"
                      : "#535570";
                    return (
                      <g
                        key={JSON.stringify([from, to])}
                        opacity={
                          agent && ![from, to].includes(selected) ? 0.18 : 1
                        }
                      >
                        <title>
                          {name(from)} → {name(to)} ·{" "}
                          {event ? label(event) : "dependency"}
                        </title>
                        <line
                          x1={x(0)}
                          y1={y(0)}
                          x2={x(1)}
                          y2={y(1)}
                          stroke={color}
                          strokeWidth={event ? 2 : 1.5}
                          strokeDasharray={event ? "" : "5 5"}
                        />
                        <svg
                          x={x(0.53)}
                          y={y(0.53)}
                          overflow="visible"
                          width="1"
                          height="1"
                        >
                          <path
                            d="M-6 -5L3 0L-6 5"
                            stroke={color}
                            strokeWidth="3"
                            fill="none"
                            transform={
                              "rotate(" +
                              (Math.atan2(b.y - a.y, b.x - a.x) * 180) /
                                Math.PI +
                              ")"
                            }
                          />
                        </svg>
                        {event && !snapshot && (
                          <circle
                            r="4"
                            fill="#e3d8ff"
                            style={{ filter: "drop-shadow(0 0 5px #b395ff)" }}
                          >
                            <animate
                              attributeName="cx"
                              from={x(0)}
                              to={x(1)}
                              dur="2s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="cy"
                              from={y(0)}
                              to={y(1)}
                              dur="2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                      </g>
                    );
                  })}
                </svg>
                {list.map((a) => {
                  const { x, y } = points.get(a.id)!;
                  return (
                    <button
                      key={a.id}
                      className={"node " + a.category}
                      aria-pressed={a.id === selected}
                      title={a.taskDescription}
                      style={{
                        left: x * 100 + "%",
                        top: y * 100 + "%",
                        opacity: matches(a) ? 1 : 0.18,
                        transform: "translate(-50%,-50%) scale(" + zoom + ")",
                      }}
                      onClick={() => select(selected === a.id ? "" : a.id)}
                    >
                      <Bot agent={a} />
                      <span className="plate">
                        <b>
                          <i className={a.status} />
                          {a.name}
                        </b>
                        <small>{a.taskDescription || a.category}</small>
                        <span className="meter">
                          <span
                            style={{ width: a.progress + "%" }}
                            className={a.status}
                          />
                        </span>
                      </span>
                    </button>
                  );
                })}
                {!list.length && (
                  <p className="empty">
                    {live.connected
                      ? "Waiting for agents · POST /api/agent"
                      : "Connecting to DevStage…"}
                  </p>
                )}
              </div>
            </div>
            <footer>
              <span>┄ Dependency</span>
              <span style={{ color: "#bfabff" }}>━ Recent interaction</span>
              <span className="spacer" />
              <button
                aria-label="Zoom out"
                onClick={() => scale(Math.max(0.6, zoom - 0.1))}
              >
                −
              </button>
              <button title="Reset zoom" onClick={() => scale(1)}>
                {Math.round(zoom * 100)}%
              </button>
              <button
                aria-label="Zoom in"
                onClick={() => scale(Math.min(2, zoom + 0.1))}
              >
                +
              </button>
            </footer>
          </>
        )}
      </section>
      <aside>
        <div className="row">
          <h2>{agent ? "Agent details" : "Activity"}</h2>
          {agent ? (
            <button onClick={() => select("")}>Close ×</button>
          ) : (
            <small>{snapshot ? "Paused" : events.length + " events"}</small>
          )}
        </div>
        {agent ? (
          <article key={agent.id}>
            {!office && <Bot agent={agent} />}
            <h2>{agent.name}</h2>
            <small>
              {agent.category} · {agent.id}
            </small>
            <p>{agent.taskDescription}</p>
            <div className="row">
              <span>
                <i className={agent.status} />
                {agent.status}
              </span>
              {Math.round(agent.progress)}% ·{" "}
              {Math.floor(agent.elapsedMs / 1000)}s
            </div>
            {agent.dependencies.length > 0 && (
              <p>Depends on {agent.dependencies.map(name).join(", ")}</p>
            )}
            {Object.hasOwn(data.inbox, agent.id) || data.mode === "mock" ? (
              <Chat
                agent={agent}
                simulated={!Object.hasOwn(data.inbox, agent.id)}
                disabled={!!snapshot || !live.connected}
              />
            ) : (
              <p>
                Monitor only · connect this worker to the inbox API to chat.
              </p>
            )}
            <details>
              <summary>Logs ({agent.logs.length})</summary>
              {agent.logs
                .slice()
                .reverse()
                .map((l, i) => (
                  <pre key={i}>{l}</pre>
                ))}
            </details>
            <h3>Interactions</h3>
          </article>
        ) : (
          <div className="counts">
            {["active", "complete", "error"].map((s) => (
              <span key={s}>
                <i className={s} />
                {list.filter((a) => a.status === s).length} {s}
              </span>
            ))}
          </div>
        )}
        {history.length === 0 && <p>Waiting for interactions…</p>}
        {history.map((e) => (
          <div className="event" key={e.id}>
            <div className="row">
              <b>{label(e)}</b>
              <small>{new Date(e.timestamp).toLocaleTimeString("en-GB")}</small>
            </div>
            <button
              disabled={!data.agents.has(e.sourceAgentId)}
              onClick={() => select(e.sourceAgentId)}
            >
              {name(e.sourceAgentId)}
            </button>{" "}
            →{" "}
            <button
              disabled={!data.agents.has(e.targetAgentId)}
              onClick={() => select(e.targetAgentId)}
            >
              {name(e.targetAgentId)}
            </button>
            {e.payload && <p>{e.payload}</p>}
          </div>
        ))}
      </aside>
    </main>
  );
}
