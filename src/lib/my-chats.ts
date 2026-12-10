import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { Message } from '@/data/conversations';

/**
 * Chats you started on this phone (asking a maker about a post or a piece), so they stay in your
 * Inbox and pick up where you left off, even after the app closes. Newest first.
 */
export type MyChat = {
  /** One chat per person, post and question: `<id>:<piece>:<ask>`. */
  key: string;
  /** The conversation route's id, like `new-rosa`. */
  id: string;
  who: string;
  post?: string;
  piece?: string;
  price?: string;
  ask: string;
  messages: Message[];
  /** How far a demo script has got. */
  step: number;
  updated: number;
};

const KEY = 'my-chats.v1';
const listeners = new Set<() => void>();
let chats: MyChat[] = [];
let loaded = false;
let loading: Promise<void> | null = null;

const tell = () => listeners.forEach((l) => l());

export function loadChats() {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      // Anything saved while this was loading comes first.
      if (raw) {
        const saved = JSON.parse(raw) as MyChat[];
        chats = [...chats, ...saved.filter((s) => !chats.some((c) => c.key === s.key))];
      }
    })
    .catch(() => undefined)
    .then(() => {
      loaded = true;
      tell();
    });
  return loading;
}
loadChats();

const write = () => AsyncStorage.setItem(KEY, JSON.stringify(chats)).catch(() => undefined);

/** The chat, if you've started it. */
export const getChat = (key: string) => chats.find((c) => c.key === key);

export function saveChat(chat: MyChat) {
  chats = [chat, ...chats.filter((c) => c.key !== chat.key)];
  tell();
  return write();
}

export function removeChat(key: string) {
  chats = chats.filter((c) => c.key !== key);
  tell();
  return write();
}

/** Your chats, newest first, kept current. `ready` is false until they've been read from the phone. */
export function useMyChats() {
  const [state, setState] = useState({ chats, ready: loaded });
  useEffect(() => {
    const refresh = () => setState({ chats, ready: loaded });
    listeners.add(refresh);
    loadChats().then(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, []);
  return state;
}
