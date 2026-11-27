import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadStore } from './store-harness.mjs';

test('a pinned chat that leaves the list and comes back is still pinned', () => {
  const k = 'gc-1|spaces/A';
  const chat = { accountId: 'gc-1', id: 'spaces/A', kind: 'space', unread: 0, lastTs: 1, order: 1 };
  const s = loadStore();
  s.set({ chats: { [k]: chat }, favorites: [k] });
  // a provider list that came back short, or Telegram before the chat has its position
  s.applyEvent({ type: 'chatRemoved', accountId: 'gc-1', chatId: 'spaces/A' });
  assert.equal(s.state().chats[k], undefined);
  s.applyEvent({ type: 'chat', chat });
  assert.deepEqual([...s.state().favorites], [k]);
});

test('reordering the visible pins keeps the ones whose chat is not loaded', () => {
  const s = loadStore();
  s.set({ favorites: ['a|1', 'gone|9', 'a|2'] });
  s.reorderFavorites(['a|2', 'a|1']);
  assert.deepEqual([...s.state().favorites], ['a|2', 'a|1', 'gone|9']);
});
