import { expect, test } from "vitest";
import { Conversation } from "../server/chat";
test("only outbound messages queue, pickup preserves the conversation", () => {
  const desk = new Conversation();
  expect(desk.write("you", "  hello  ")).toBe(200);
  expect(desk.write("you", "  ")).toBe(400);
  expect(desk.write("you", "x".repeat(1001))).toBe(400);
  expect(desk.receive()).toEqual(["hello"]);
  desk.write("agent", "how can I help?");
  expect(desk.receive()).toEqual([]);
  expect(desk.entries.map((m) => [m.text, m.pending])).toEqual([
    ["hello", false],
    ["how can I help?", false],
  ]);
});
test("chat retains outstanding messages when history fills", () => {
  const desk = new Conversation();
  for (let i = 0; i < 20; i++) desk.write("you", String(i));
  expect(desk.write("you", "extra")).toBe(429);
  for (let i = 0; i < 90; i++) desk.write("agent", String(i));
  expect(desk.entries.length).toBe(80);
  expect(desk.receive()).toHaveLength(20);
});
