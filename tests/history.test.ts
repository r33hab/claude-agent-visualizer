import { expect, test } from 'vitest';
import { InteractionHistory } from '../server/history';
import type { InteractionEvent } from '../src/types/agent';

test('retains unique workflow events across polls, newest first, until cleared', () => {
  const history = new InteractionHistory();
  const events: InteractionEvent[] = Array.from({length: 151}, (_, timestamp) => ({
    id: String(timestamp), timestamp, type: 'task_handoff', priority: 'physical',
    sourceAgentId: 'lead', targetAgentId: 'coder',
  }));
  history.update(events);
  history.update([events[150], {...events[0], type:'heartbeat', timestamp: 999}]);
  expect(history.update([])).toEqual(events.slice(1).reverse());
  history.clear();
  expect(history.update([])).toEqual([]);
});
