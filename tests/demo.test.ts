import { expect, test } from "vitest";
import { frame, respond, story } from "../pages/demo";

test("each handoff connects to the next desk and matches its chat", () => {
  story.forEach((_, step) => {
    const { from, to, list, event } = frame(step);
    expect(event.sourceAgentId).toBe(list[from].id);
    expect(event.targetAgentId).toBe(list[to].id);
    expect(frame((step + 1) % story.length).from).toBe(to);
    expect(respond(from, "Who's next?")).toContain(event.payload);
    expect(respond(to, "What are you working on?")).toBe(list[to].logs[0]);
  });
});
