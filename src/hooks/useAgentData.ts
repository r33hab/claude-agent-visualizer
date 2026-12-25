import { useState, useEffect, useRef, useCallback } from "react";
import type { AgentState, InteractionEvent, SwarmState } from "../types/agent";

const WS_URL = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;
const RECONNECT_DELAY = 2000;

export function useAgentData(withHistory = false) {
  const [agents, setAgents] = useState<Map<string, AgentState>>(new Map());
  const [interactions, setInteractions] = useState<InteractionEvent[]>([]);
  const [swarm, setSwarm] = useState<SwarmState>({
    environment: "idle",
    totalAgents: 0,
    activeAgents: 0,
    errorCount: 0,
    elapsedMs: 0,
  });
  const [mode, setMode] = useState("");
  const [inbox, setInbox] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as {
          mode: string;
          inbox: Record<string, number>;
          agents: Record<string, AgentState>;
          history?: InteractionEvent[];
          interactions: InteractionEvent[];
          swarm: SwarmState;
        };
        setAgents(new Map(Object.entries(data.agents)));
        setMode(data.mode);
        setInbox(data.inbox ?? {});
        setInteractions(withHistory ? data.history ?? data.interactions : data.interactions);
        setSwarm(data.swarm);
      } catch {
        /* ignore malformed */
      }
    };

    ws.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
    };

    ws.onerror = () => ws.close();
  }, [withHistory]);

  useEffect(() => {
    connect();
    return () => {
      if (wsRef.current) wsRef.current.onclose = null;
      wsRef.current?.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect]);

  return { agents, interactions, swarm, connected, mode, inbox };
}
