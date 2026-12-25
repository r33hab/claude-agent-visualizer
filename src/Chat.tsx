import { useState, useEffect, useRef } from "react";
import type { AgentState } from "./types/agent";
import "./chat.css";
type Entry = {
  id: number;
  from: "you" | "agent";
  text: string;
  at: number;
  pending: boolean;
};
const demos = new Map<string, Entry[]>();
function simulate(a: AgentState, text: string) {
  if (/depend|who|handoff|review/i.test(text))
    return a.dependencies.length
      ? "I’m following " +
          a.dependencies.join(", ") +
          ". My task is " +
          a.taskDescription +
          "."
      : "My task is " +
          a.taskDescription +
          ". I have no upstream dependencies.";
  if (/logs?|last|update/i.test(text) && a.logs.length) return a.logs.at(-1)!;
  if (/what|how|progress|status|task|working|doing/i.test(text))
    return (
      a.taskDescription +
      " · " +
      Math.round(a.progress) +
      "% complete. My status is " +
      a.status +
      "."
    );
  return "This is a simulated desk. Ask about my task, progress, dependencies or latest log.";
}
export function Chat({
  agent,
  simulated,
  disabled = false,
  answer,
}: {
  agent: AgentState;
  simulated: boolean;
  disabled?: boolean;
  answer?: (text: string) => string;
}) {
  const url = "/api/inbox/" + encodeURIComponent(agent.id);
  const [entries, show] = useState<Entry[]>(() =>
    simulated ? (demos.get(agent.id) ?? []) : [],
  );
  const [draft, edit] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState("");
  const [offline, mark] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const last = entries.at(-1);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [last?.id]);
  useEffect(() => {
    if (simulated || disabled || busy) return;
    const abort = new AbortController();
    let timer: number;
    async function refresh() {
      try {
        const r = await fetch(url, { signal: abort.signal, cache: "no-store" });
        if (!r.ok) throw Error();
        const next = await r.json();
        if (!abort.signal.aborted) {
          show(next);
          mark(false);
        }
      } catch {
        if (!abort.signal.aborted) mark(true);
      }
      if (!abort.signal.aborted) timer = window.setTimeout(refresh, 1100);
    }
    refresh();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [url, simulated, disabled, busy]);
  async function send(input: string) {
    const text = input.trim();
    if (!text || busy || disabled) return;
    setBusy(true);
    warn("");
    try {
      if (simulated) {
        const next: Entry[] = [
          ...entries.slice(-58),
          { id: Date.now(), from: "you", text, at: Date.now(), pending: false },
          {
            id: Date.now() + 1,
            from: "agent",
            text: answer ? answer(text) : simulate(agent, text),
            at: Date.now(),
            pending: false,
          },
        ];
        demos.set(agent.id, next);
        show(next);
      } else {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        if (!r.ok) throw Error();
        show((await r.json()).entries);
      }
      edit("");
    } catch {
      warn("Message not sent. Check the worker or retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="chat">
      <div className="chatHeading">
        <b>Chat</b>
        <span>
          {disabled
            ? "Paused"
            : simulated
              ? "Simulated replies"
              : offline
                ? "Reconnecting"
                : "Worker inbox"}
        </span>
      </div>
      <div ref={log} role="log" aria-label={"Chat with " + agent.name}>
        {!entries.length && (
          <div className="suggest">
            <p>
              {simulated
                ? "Try a question about this desk."
                : "Replies appear when the worker reads and responds."}
            </p>
            {["What are you working on?", "Any dependencies?"].map((q) => (
              <button
                key={q}
                disabled={disabled || busy}
                onClick={() => send(q)}
              >
                {q}
              </button>
            ))}
          </div>
        )}
        {entries.map((m) => (
          <div key={m.id} className={"bubble " + m.from}>
            <small>
              {m.from === "you" ? "You" : agent.name} ·{" "}
              {new Date(m.at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
              {m.from === "you" &&
                !simulated &&
                (m.pending ? " · queued" : " · picked up")}
            </small>
            <div>{m.text}</div>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <textarea
          rows={2}
          maxLength={1000}
          aria-label={"Message " + agent.name}
          disabled={busy || disabled}
          placeholder={"Message " + agent.name + "…"}
          value={draft}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              send(draft);
            }
          }}
        />
        <button
          aria-label="Send message"
          disabled={busy || disabled || !draft.trim()}
        >
          ↑
        </button>
      </form>
      {error && <small role="alert">{error}</small>}
    </section>
  );
}
