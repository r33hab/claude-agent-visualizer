import type { Express, RequestHandler } from "express";

type Message = {
  id: number;
  from: "you" | "agent";
  text: string;
  at: number;
  pending: boolean;
};

export class Conversation {
  private sequence = 0;
  entries: Message[] = [];
  get pending() {
    return this.entries.filter((m) => m.pending);
  }
  write(from: Message["from"], text: unknown) {
    if (
      typeof text !== "string" ||
      !text.trim() ||
      text.length > (from === "you" ? 1000 : 8000)
    )
      return 400;
    if (from === "you" && this.pending.length >= 20) return 429;
    this.entries.push({
      id: ++this.sequence,
      from,
      text: text.trim(),
      at: Date.now(),
      pending: from === "you",
    });
    if (this.entries.length > 80)
      this.entries.splice(
        this.entries.findIndex((m) => !m.pending),
        1,
      );
    return 200;
  }
  receive() {
    return this.pending.map((m) => {
      m.pending = false;
      return m.text;
    });
  }
}

export function registerChat(
  app: Express,
  agents: ReadonlyMap<string, unknown>,
  threads: Map<string, Conversation>,
) {
  app.use("/api/inbox/:id", (req, res, next) => {
    if (!agents.has(req.params.id)) return res.sendStatus(404);
    if (
      !["127.0.0.1", "localhost", "[::1]"].includes(req.hostname) ||
      req.get("sec-fetch-site") === "cross-site"
    )
      return res.sendStatus(403);
    if (!threads.has(req.params.id))
      threads.set(req.params.id, new Conversation());
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/inbox/:id", (req, res) => {
    res.json(threads.get(req.params.id)!.entries);
  });
  app.post("/api/inbox/:id/receive", (req, res) => {
    res.json({ messages: threads.get(req.params.id)!.receive() });
  });
  function write(from: Message["from"]): RequestHandler<{ id: string }> {
    return (req, res) => {
      const thread = threads.get(req.params.id)!;
      const status = thread.write(from, req.body?.message);
      if (status !== 200) return res.sendStatus(status);
      res.json({ queued: from === "you", entries: thread.entries });
    };
  }
  app.post("/api/inbox/:id", write("you"));
  app.post("/api/inbox/:id/reply", write("agent"));
}
