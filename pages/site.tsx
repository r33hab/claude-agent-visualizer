import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { McpBridge } from "../server/mcp-bridge";
import type { AgentState, InteractionEvent } from "../src/types/agent";
import { Chat } from "../src/Chat";
import "./site.css";

const Office = lazy(() => import("../src/office/Office"));
const repo = "https://github.com/r33hab/claude-agent-visualizer";
const source = repo + "/tree/workflow-studio";
const commands =
  "git clone -b workflow-studio " +
  repo +
  ".git\ncd claude-agent-visualizer\nnpm ci && npm run build\nnpm run server";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const webgl = !!document.createElement("canvas").getContext("webgl2");
const tours = [
  {
    name: "Office",
    title: "One room, eight desks.",
    copy: "Each person represents an agent. Click a desk to see its task, progress, and recent work.",
  },
  {
    name: "Handoff",
    title: "From code to review.",
    copy: "Follow the light from MainCoder to Reviewer as a review request changes hands.",
  },
  {
    name: "Chat",
    title: "Ask at the desk.",
    copy: "Try a simulated conversation here. Connect a local worker for real replies.",
  },
];
function Site() {
  const [agents, list] = useState<AgentState[]>([]);
  const [step, go] = useState(0);
  const [desk, focus] = useState("");
  const [stop, pause] = useState(reduce.matches);
  const [event, signal] = useState<InteractionEvent[]>([]);
  const [copied, copy] = useState("");
  const [bridge] = useState(() => new McpBridge());
  useEffect(() => {
    const motion = () => pause(reduce.matches);
    reduce.addEventListener("change", motion);
    return () => reduce.removeEventListener("change", motion);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function update() {
      const state = await bridge.poll();
      if (!mounted) return;
      list([...state.agents.values()]);
      if (step === 1)
        signal([
          {
            id: "review",
            type: "review_request",
            priority: "physical",
            sourceAgentId: "agent-002",
            targetAgentId: "agent-003",
            timestamp: Date.now(),
          },
        ]);
      else if (!stop && state.interactions.length)
        signal(state.interactions.slice(0, 1));
    }
    update();
    const t = stop ? undefined : setInterval(update, 1700);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, [bridge, stop, step]);
  const selected = agents.find((a) => a.id === desk);
  function tour(n: number, id = "agent-002") {
    go(n);
    focus(n === 2 ? id : "");
    signal([]);
  }
  async function install() {
    try {
      await navigator.clipboard.writeText(commands);
      copy("Copied");
    } catch {
      copy("Select the commands below");
    }
    setTimeout(() => copy(""), 2500);
  }
  return (
    <>
      <header>
        <a className="brand" href="#top">
          <img src="./mark.svg" width="31" alt="" />
          DevStage
        </a>
        <nav>
          <a href="#tour">Tour</a>
          <a href="#install">Install</a>
          <a className="git" href={source}>
            GitHub <span>↗</span>
          </a>
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <div className="intro">
            <div className="kicker">
              <i /> Claude Code visualizer
            </div>
            <h1>
              Your agents,
              <br />
              <em>at work.</em>
            </h1>
            <p>
              See who’s coding, who’s reviewing, and where work changes hands in
              a shared 3D office.
            </p>
            <div className="actions">
              <a href="#install">
                Get started <span>↓</span>
              </a>
              <button onClick={() => tour(2)}>
                Try chat <span>↗</span>
              </button>
            </div>
          </div>
          <div className={stop ? "stage paused" : "stage"}>
            <div className="theatre">
              {webgl && agents.length ? (
                <Suspense
                  fallback={
                    <img
                      className="fallback"
                      src="./office.jpeg"
                      alt="DevStage office"
                    />
                  }
                >
                  <Office
                    showcase
                    list={agents}
                    selected={desk}
                    select={(id) => tour(2, id)}
                    events={event}
                    matches={() => true}
                    paused={stop}
                  />
                </Suspense>
              ) : (
                <img
                  className="fallback"
                  src="./office.jpeg"
                  alt="DevStage office"
                />
              )}
            </div>
            <div className="sceneBar">
              <span>
                <i />
                {selected
                  ? selected.name + " · " + selected.status
                  : step === 1
                    ? "MainCoder → Reviewer"
                    : "8 agents · Demo office"}
              </span>
              <button
                aria-label={stop ? "Play animation" : "Pause animation"}
                onClick={() => pause(!stop)}
              >
                {stop ? "▶" : "Ⅱ"}
              </button>
            </div>
          </div>
          {selected && (
            <div className="talk">
              <div className="topline">
                <select
                  value={desk}
                  aria-label="Demo agent"
                  onChange={(e) => focus(e.target.value)}
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <button onClick={() => tour(0)}>← Office</button>
              </div>
              <p>
                {selected.taskDescription} · {Math.round(selected.progress)}%
              </p>
              <Chat key={desk} simulated agent={selected} />
            </div>
          )}
        </section>
        <section id="tour">
          {tours.map((item, n) => (
            <button
              key={n}
              aria-pressed={step === n}
              onClick={() => {
                tour(n);
                document
                  .querySelector(".hero")
                  ?.scrollIntoView({ block: "center" });
              }}
            >
              <span>
                0{n + 1} / {item.name}
              </span>
              <h2>{item.title}</h2>
              <p>{item.copy}</p>
            </button>
          ))}
        </section>
        <section id="install">
          <div>
            <div className="kicker">Quick start</div>
            <h2>Open your office.</h2>
            <p>
              Run the demo locally with Node.js 22 and npm. For a real
              conversation, sign in to Claude Code and run{" "}
              <code>npm run chat</code> in another terminal. Claude usage
              applies.
            </p>
            <a href={source + "#office"}>Read the setup guide ↗</a>
          </div>
          <div className="terminal">
            <div className="topline">
              <span>Terminal</span>
              <button onClick={install}>{copied || "Copy commands"}</button>
            </div>
            <pre>{commands}</pre>
          </div>
        </section>
      </main>
      <footer>
        <a className="brand" href="#top">
          <img src="./mark.svg" width="24" alt="" />
          DevStage
        </a>
        <a href={repo + "/issues"}>Report an issue ↗</a>
        <a href="https://github.com/r33hab">r33hab ↗</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Site />);
