// Optional standalone Claude Code conversation. No model calls until the user sends a message.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

const name = process.argv[2] || "Claude";
const type = process.argv[3] || "coder";
const id = "desk-" + randomUUID();
const base =
  "http://127.0.0.1:" + (Number(process.env.DEVSTAGE_PORT) || 3847) + "/api/";
let session: string | undefined;

async function post(path: string, body: object = {}) {
  const response = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error(path + " returned " + response.status);
  return response.json();
}
function answer(prompt: string) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn(
      "claude",
      [
        "-p",
        "--output-format",
        "json",
        "--tools",
        "",
        "--strict-mcp-config",
        "--append-system-prompt",
        "Your name is " +
          name +
          ". Your role is " +
          type +
          ". Respond directly to the person at your DevStage desk. You cannot use tools.",
        ...(session ? ["--resume", session] : []),
      ],
      { timeout: 150000 },
    );
    let body = "";
    child.stdout.on("data", (chunk) => (body += chunk));
    child.stderr.resume();
    child.on("error", reject);
    child.stdin.on("error", reject);
    child.on("close", (code) => {
      try {
        const result = JSON.parse(body);
        if (
          code !== 0 ||
          result.is_error ||
          !result.result ||
          !result.session_id
        )
          throw Error("Claude did not respond");
        session = result.session_id;
        resolve(result.result.slice(0, 8000));
      } catch (e) {
        reject(e);
      }
    });
    child.stdin.end(prompt);
  });
}
async function run() {
  await post("agent", {
    id,
    name,
    type,
    status: "idle",
    task: "Ready for chat",
  });
  console.log("Chat desk ready:", name, id);
  for (;;) {
    const { messages } = await post("inbox/" + id + "/receive");
    for (const message of messages) {
      await post("agent", { id, status: "active", task: "Writing a reply" });
      const reply = await answer(message).catch(
        () =>
          "Claude could not respond. Check the local Claude Code installation, login and usage limits.",
      );
      await post("inbox/" + id + "/reply", { message: reply });
      await post("agent", { id, status: "idle", task: "Ready for chat" });
    }
    await wait(900);
  }
}
async function close() {
  await fetch(base + "agent/" + id, { method: "DELETE" }).catch(() => {});
}
process.once("SIGINT", async () => {
  await close();
  process.exit();
});
process.once("SIGTERM", async () => {
  await close();
  process.exit();
});
run().catch(async (e) => {
  console.error(e.message);
  await close();
  process.exitCode = 1;
});
