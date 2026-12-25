import type { InteractionEvent } from '../src/types/agent.js';

export class InteractionHistory {
  private recent = new Map<string, InteractionEvent>();

  update(events: InteractionEvent[]) {
    for (const event of events) {
      if (event.type !== 'heartbeat') this.recent.set(event.id, event);
    }
    const ordered = [...this.recent.values()].sort((a, b) => b.timestamp - a.timestamp);
    for (const event of ordered.slice(150)) this.recent.delete(event.id);
    return ordered.slice(0, 150);
  }

  clear() {
    this.recent.clear();
  }
}
