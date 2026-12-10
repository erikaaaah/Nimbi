import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

/**
 * Chats you deleted, and messages you deleted from a chat, kept on this phone. The conversations
 * themselves are example content (src/data/conversations.ts), so deleting hides them here rather
 * than removing them for the other person.
 */
type Edits = { chats: string[]; messages: Record<string, number[]> };

const KEY = 'chat-edits.v1';
const listeners = new Set<() => void>();
let edits: Edits = { chats: [], messages: {} };
let loaded: Promise<void> | null = null;

function load() {
  loaded ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      if (raw) edits = { chats: [], messages: {}, ...(JSON.parse(raw) as Partial<Edits>) };
    })
    .catch(() => undefined)
    .then(() => listeners.forEach((l) => l()));
  return loaded;
}

async function save(next: Edits) {
  edits = next;
  listeners.forEach((l) => l());
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
}

/** Deletes a whole chat from your Inbox. */
export async function deleteChat(id: string) {
  await load();
  if (!edits.chats.includes(id)) await save({ ...edits, chats: [...edits.chats, id] });
}

/** Deletes one message (by its place in the conversation as it was first written). */
export async function deleteMessage(chatId: string, index: number) {
  await load();
  const gone = edits.messages[chatId] ?? [];
  if (!gone.includes(index)) await save({ ...edits, messages: { ...edits.messages, [chatId]: [...gone, index] } });
}

/** What you've deleted, kept current. `ready` is false until it's been read from the phone. */
export function useChatEdits(): Edits & { ready: boolean } {
  const [state, setState] = useState({ ...edits, ready: false });
  useEffect(() => {
    const refresh = () => setState({ ...edits, ready: true });
    listeners.add(refresh);
    load().then(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, []);
  return state;
}
