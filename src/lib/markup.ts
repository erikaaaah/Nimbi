import { useSyncExternalStore } from 'react';

/** A mark on a picture, in the drawing area's own points: a line or arrow (an SVG path), or a note. */
export type Stroke = { d: string; color: string } | { text: string; x: number; y: number; color: string };

/**
 * What "Sketch and mark up" opens on: your own pictures (a piece's, or a request's), passed here
 * rather than in the link because a picture's address can be very long on the web. The marks
 * drawn on each picture are kept here too, so reopening a picture shows them again.
 */
type Target = { title: string; photos: string[]; start: number };

let target: Target | null = null;
const marks = new Map<string, Stroke[]>();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

/** Opens Mark up on these pictures next (starting on `start`), or on a blank page if there are none. */
export function markUp(title: string, photos: string[], start = 0) {
  target = { title, photos, start: Math.max(0, Math.min(start, photos.length - 1)) };
}

/** What Mark up was opened on; null when it was opened from the demo (Mia's fairy wings). */
export function markupTarget() {
  return target;
}

/** Leaving Mark up: the next one opened without markUp() is the demo again. */
export function clearMarkupTarget() {
  target = null;
}

export function marksFor(uri: string) {
  return marks.get(uri) ?? [];
}

export function saveMarks(uri: string, strokes: Stroke[]) {
  if (strokes.length) marks.set(uri, strokes);
  else marks.delete(uri);
  tell();
}

/** Re-renders when marks are saved, so a picture can show it's been marked up. */
export function useMarked(uri: string) {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => marks.has(uri),
  );
}
