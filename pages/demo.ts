import {
  AgentCategory as Role,
  type AgentState,
  type InteractionEvent,
} from "../src/types/agent";

const desks = [
  [
    Role.Coordinator,
    "Coordinator",
    "Plan the password reset flow",
    "I split the work into the email, the reset form and the API.",
  ],
  [
    Role.Coder,
    "Backend",
    "Build the reset endpoint",
    "The API now accepts a reset token and a new password.",
  ],
  [
    Role.Reviewer,
    "Reviewer",
    "Review the API changes",
    "I’m checking that expired links return a useful error.",
  ],
  [
    Role.Security,
    "Security",
    "Check token expiry",
    "I’m checking what happens when someone opens the same link twice.",
  ],
  [
    Role.Tester,
    "QA",
    "Test the recovery flow",
    "I’m testing valid, expired and already used links.",
  ],
  [
    Role.Researcher,
    "Research",
    "Check email requirements",
    "The email needs the reset link and its expiration time.",
  ],
  [
    Role.DevOps,
    "Release",
    "Prepare a staging build",
    "The staging environment uses a test mailbox.",
  ],
  [
    Role.Designer,
    "Design",
    "Design the reset form",
    "The form includes a password field and a link back to sign in.",
  ],
] as const;

export const story: [number, number, string, InteractionEvent["type"]][] = [
  [0, 5, "Check what the reset email needs.", "coordinator_delegation"],
  [5, 7, "Include the expiry time next to the link.", "memory_sharing"],
  [7, 1, "The reset form is ready for the API.", "task_handoff"],
  [1, 2, "Can you review the reset endpoint?", "review_request"],
  [2, 3, "Check that a link only works once.", "review_request"],
  [3, 4, "The token check passed. Try an expired link.", "review_complete"],
  [4, 6, "All three test cases passed. Deploy to staging.", "task_handoff"],
  [6, 0, "The password reset flow is on staging.", "status_update"],
];
export function frame(step: number) {
  const [from, to, text, type] = story[step];
  const list: AgentState[] = desks.map(
    ([category, name, taskDescription, note], i) => {
      const order = story.findIndex(([sender]) => sender === i);
      const done = order <= step;
      const working = to === i || order === step + 2;
      return {
        category,
        type: category,
        id: name,
        name,
        taskDescription,
        progress: working ? 50 : done ? 100 : 0,
        status: working ? "active" : done ? "complete" : "idle",
        elapsedMs: step * 7000,
        logs: [note],
        dependencies: order ? [desks[story[order - 1][0]][1]] : [],
        dependents: [],
      };
    },
  );
  const event: InteractionEvent = {
    id: "step-" + step,
    sourceAgentId: list[from].id,
    targetAgentId: list[to].id,
    type,
    priority: "physical",
    payload: text,
    timestamp: Date.now(),
  };
  return { list, event, from, to };
}

export function respond(seat: number, input: string) {
  const outgoing = story.find(([sender]) => sender === seat)!;
  const incoming = story.find(([, target]) => target === seat)!;
  if (/depend|need|waiting|blocked|before/i.test(input)) {
    return seat === 0
      ? "I start the workflow. Release lets me know when staging is ready."
      : desks[incoming[0]][1] + " sent me this request. “" + incoming[2] + "”";
  }
  if (/handoff|who|next|send/i.test(input))
    return (
      "My next message goes to " +
      desks[outgoing[1]][1] +
      ". “" +
      outgoing[2] +
      "”"
    );
  if (/working|status|progress|task|update|what|how|log/i.test(input))
    return desks[seat][3];
  return "This demo can show my task, what I need and who I hand off to. Try “Who’s next?”";
}
