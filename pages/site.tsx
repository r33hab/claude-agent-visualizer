import { lazy, Suspense, useEffect, useState, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { Chat } from "../src/Chat";
import { frame, story, respond } from "./demo";
import { Portrait } from "./Portrait";
import "./site.css";
import { Title, Plane } from "./Flight";
import "./flight.css";

const Office = lazy(() => import("../src/office/Office"));
const repo = "https://github.com/r33hab/claude-agent-visualizer";
const source = repo + "/tree/workflow-studio";
const commands =
  "git clone -b workflow-studio " +
  repo +
  ".git\ncd claude-agent-visualizer\nnpm ci && npm run build\nnpm run server";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const webgl = !!document.createElement("canvas").getContext("webgl2");
const icons = {
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  chat: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 1-2zM8 9h9M8 13h5",
  next: "m9 5 7 7-7 7",
  previous: "m15 5-7 7 7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  play: "M6 4v16l13-8z",
  pause: "M8 5v14M16 5v14",
  close: "m6 6 12 12M6 18 18 6",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "pause" ? 4 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function Install({ onOpen }: { onOpen: (open: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [feedback, set] = useState("");
  return (
    <>
      <button
        className="primary"
        onClick={() => {
          set("");
          onOpen(true);
          ref.current?.showModal();
        }}
      >
        <Icon name="download" />
        Install locally
      </button>
      <dialog onClose={() => onOpen(false)} aria-labelledby="install" ref={ref}>
        <div className="bar">
          <h2 id="install">Run DevStage locally</h2>
          <button
            className="icon"
            aria-label="Close"
            onClick={() => ref.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <p>
          With Git, Node.js 22 and npm installed, run these commands in a
          terminal.
        </p>
        <pre>{commands}</pre>
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(commands);
              set("Copied");
            } catch {
              set("Select and copy the commands above");
            }
          }}
        >
          {feedback || "Copy commands"}
        </button>
        <p>
          The server opens the demo office. To chat with Claude, sign in to
          Claude Code and run <code>npm run chat</code> in a second terminal.
          This uses your Claude account.
        </p>
        <a href={source + "#connect-existing-workers"}>
          Connect your existing workers
        </a>
      </dialog>
    </>
  );
}
function Site() {
  const [flying, fly] = useState(true);
  const [step, go] = useState(0);
  const [seat, select] = useState(-1);
  const [stop, pause] = useState(reduce.matches);
  const [hover, point] = useState("");
  const panel = useRef<HTMLElement>(null);
  const { list, event, from, to } = useMemo(() => frame(step), [step]);
  const agent = list[seat];
  const [install, setInstall] = useState(false);
  const frozen = stop || !!agent || install;
  const advance = (delta: number) =>
    go((s) => (s + delta + story.length) % story.length);
  useEffect(() => {
    const motion = () => pause(reduce.matches);
    reduce.addEventListener("change", motion);
    return () => reduce.removeEventListener("change", motion);
  }, []);
  useEffect(() => {
    if (frozen || flying) return;
    const timer = setTimeout(() => advance(1), 7200);
    return () => clearTimeout(timer);
  }, [step, frozen, flying]);
  function visit(n: number) {
    fly(false);
    point("");
    select(n);
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
      if (panel.current) panel.current.scrollTop = 0;
      if (window.innerWidth <= 860) window.scrollTo(0, 0);
    });
  }
  function home() {
    select(-1);
    fly(true);
    point("");
    go(0);
    window.scrollTo(0, 0);
  }
  return (
    <div className={(flying ? "flight" : "inside") + (frozen ? " still" : "")}>
      <header>
        <h1>
          <button onClick={home} aria-label="DevStage home">
            <svg
              viewBox="0 0 66 34"
              width="56"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 3h24l-6 6H5zm8 9h10l4 6h-9zm58-9H42l6 6h13zm-8 9H48l-4 6h9z" />
              <path
                d="M33 0 20 13l13 18 13-18zM28 13l5-6 5 6-5 8z"
                fillRule="evenodd"
              />
            </svg>
            {flying ? "DevStage" : "Back to sky"}
          </button>
        </h1>
        {!flying && <span>Claude Code agent visualizer</span>}
        <nav>
          <a href={source}>
            GitHub{" "}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M3 13 13 3M4 3H13V12" />
            </svg>
          </a>
          <Install onOpen={setInstall} />
        </nav>
      </header>
      <main
        onKeyDown={(e) => {
          if (e.key === "Escape" && agent) visit(-1);
          else if (e.key === "Escape" && !flying) home();
        }}
      >
        <section
          className={"stage" + (agent ? " closeup" : "")}
          aria-label="Interactive office"
        >
          {flying && (
            <>
              <div className="sky" />
              <Plane />
              <Plane reverse />
              <div className="mast">
                <Title />
              </div>
              <div className="boarding">
                <p>Watch Claude Code agents work together in 3D.</p>
                <button className="enter" onClick={() => visit(-1)}>
                  Enter office <Icon name="arrow" />
                </button>
              </div>
              <button
                className="suspend"
                aria-label={stop ? "Play animation" : "Pause animation"}
                onClick={() => pause(!stop)}
              >
                <Icon name={stop ? "play" : "pause"} />
              </button>
            </>
          )}
          {!flying && (
            <div className="context">
              {agent ? (
                <button onClick={() => visit(-1)}>
                  <Icon name="back" />
                  All desks
                </button>
              ) : (
                <>
                  <b>
                    <span className="wide">Workflow</span>
                    <span className="compact">Claude Code</span> demo
                  </b>
                  <span>Add password reset</span>
                </>
              )}
            </div>
          )}
          <div className="theatre">
            {webgl ? (
              <Suspense
                fallback={
                  flying ? (
                    <img
                      className="fallback"
                      alt="DevStage airborne office"
                      src="./flight.webp"
                    />
                  ) : (
                    <span className="loading">Opening the office…</span>
                  )
                }
              >
                <Office
                  flying={flying}
                  showcase
                  highlighted={hover}
                  list={list}
                  selected={agent?.name ?? ""}
                  select={(id) => visit(list.findIndex((a) => a.name === id))}
                  events={[event]}
                  matches={() => true}
                  paused={frozen}
                />
              </Suspense>
            ) : (
              <img
                className="fallback"
                src={flying ? "./flight.webp" : "./room.jpeg"}
                alt="DevStage office preview"
              />
            )}
          </div>
          {!agent && !flying && (
            <div className="playback">
              <div className="transport">
                <button
                  aria-label="Previous handoff"
                  onClick={() => {
                    pause(true);
                    advance(-1);
                  }}
                >
                  <Icon name="previous" />
                </button>
                <button
                  className="play"
                  aria-label={stop ? "Play demo" : "Pause demo"}
                  onClick={() => pause(!stop)}
                >
                  <Icon name={stop ? "play" : "pause"} />
                </button>
                <button
                  aria-label="Next handoff"
                  onClick={() => {
                    pause(true);
                    advance(1);
                  }}
                >
                  <Icon name="next" />
                </button>
              </div>
              <div className="handoff">
                <div>
                  <button onClick={() => visit(from)}>{list[from].name}</button>
                  <Icon name="arrow" />
                  <button onClick={() => visit(to)}>{list[to].name}</button>
                </div>
                <p>{event.payload}</p>
              </div>
              <span className="count">
                {step + 1} / {story.length}
              </span>
            </div>
          )}
        </section>
        {!flying && (
          <aside
            ref={panel}
            tabIndex={-1}
            aria-label={agent ? "Desk details" : "Agent list"}
          >
            {agent ? (
              <>
                <div className="bar">
                  <h2>
                    <Portrait seat={seat} />
                    {agent.name}
                  </h2>
                  <button
                    className="icon"
                    aria-label="Close desk"
                    onClick={() => visit(-1)}
                  >
                    <Icon name="close" />
                  </button>
                </div>
                <div className="details">
                  <strong>{agent.taskDescription}</strong>
                  <p>{agent.logs[0]}</p>
                </div>
                <Chat
                  agent={agent}
                  key={agent.id}
                  simulated
                  answer={(text) => respond(seat, text)}
                />
                <div className="switch">
                  <button onClick={() => visit((seat + 7) % 8)}>
                    <Icon name="previous" />
                    Previous desk
                  </button>
                  <button onClick={() => visit((seat + 1) % 8)}>
                    Next desk
                    <Icon name="next" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="bar">
                  <h2>Agents</h2>
                  <span>8 desks</span>
                </div>
                <p className="hint">Select a desk to see its task or chat.</p>
                <div className="roster">
                  {list.map((a, i) => (
                    <button
                      key={a.id}
                      onClick={() => visit(i)}
                      onFocus={() => point(a.name)}
                      onBlur={() => point("")}
                      onPointerMove={(e) => {
                        if (e.pointerType === "mouse") point(a.name);
                      }}
                      onPointerLeave={() => point("")}
                    >
                      <Portrait seat={i} />
                      <span>
                        <b>{a.name}</b>
                        <small>{a.taskDescription}</small>
                      </span>
                      <span className="action">
                        <Icon name="chat" />
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </aside>
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Site />);
