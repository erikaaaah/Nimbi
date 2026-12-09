import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space } from '@/constants/tokens';

export type VoiceNote = { uri: string; seconds: number };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Voice notes on a piece, for when talking is easier than typing: "Record a voice note", then
 * Stop; each note plays back and can be deleted. The clips stay on this phone for now.
 */
export function VoiceNotes({
  label,
  notes,
  onChange,
}: {
  /** What the notes are about, for screen readers: "Wings". */
  label: string;
  notes: VoiceNote[];
  onChange: (notes: VoiceNote[]) => void;
}) {
  const { c } = useTheme();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const [problem, setProblem] = useState<string | null>(null);

  const start = async () => {
    setProblem(null);
    const off = 'The microphone is off for Hallola. You can turn it on in Settings.';
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return setProblem(off);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setProblem("Couldn't start recording. Check that Hallola can use the microphone, then try again.");
    }
  };
  const stop = async () => {
    const seconds = state.durationMillis / 1000;
    await recorder.stop();
    // Back to playing through the speaker, not the earpiece.
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    if (recorder.uri && seconds >= 0.5) onChange([...notes, { uri: recorder.uri, seconds }]);
  };

  return (
    <View style={styles.wrap}>
      {notes.map((n, i) => (
        <NotePlayer
          key={n.uri}
          note={n}
          name={`${label}, voice note ${i + 1}`}
          onDelete={() => onChange(notes.filter((x) => x.uri !== n.uri))}
        />
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={state.isRecording ? `Stop recording. ${clock(state.durationMillis / 1000)}` : `Record a voice note for ${label}`}
        onPress={state.isRecording ? stop : start}
        style={[
          styles.record,
          { borderColor: state.isRecording ? c.alert : c.border, backgroundColor: c.surface },
        ]}>
        <View style={[styles.dot, state.isRecording ? styles.square : null, { backgroundColor: c.alert }]} />
        <Txt variant="bodyStrong" style={styles.flex}>
          {state.isRecording ? 'Recording… tap to stop' : 'Record a voice note'}
        </Txt>
        {state.isRecording ? <Txt color="inkMuted">{clock(state.durationMillis / 1000)}</Txt> : null}
      </Pressable>
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}
    </View>
  );
}

function NotePlayer({ note, name, onDelete }: { note: VoiceNote; name: string; onDelete: () => void }) {
  const { c } = useTheme();
  const player = useAudioPlayer(note.uri);
  const status = useAudioPlayerStatus(player);
  const total = status.duration || note.seconds;
  const done = total ? Math.min(1, status.currentTime / total) : 0;

  const toggle = async () => {
    if (status.playing) return player.pause();
    if (status.didJustFinish || (total && status.currentTime >= total - 0.1)) await player.seekTo(0);
    player.play();
  };

  return (
    <View style={[styles.note, { backgroundColor: c.subtle }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${status.playing ? 'Pause' : 'Play'} ${name}, ${clock(total)}`}
        onPress={toggle}
        hitSlop={8}
        style={[styles.play, { backgroundColor: c.accent }]}>
        <Txt variant="bodyStrong" style={{ color: c.onAccent }}>
          {status.playing ? '❚❚' : '▶'}
        </Txt>
      </Pressable>
      <View style={[styles.track, { backgroundColor: c.border }]}>
        <View style={[styles.fill, { width: `${done * 100}%`, backgroundColor: c.accent }]} />
      </View>
      <Txt variant="caption" color="inkMuted">
        {clock(status.playing || status.currentTime ? status.currentTime : total)}
      </Txt>
      <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${name}`} onPress={onDelete} hitSlop={8}>
        <Txt variant="caption" color="inkMuted">
          Delete
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[8] },
  flex: { flex: 1 },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingHorizontal: space[16],
    minHeight: 48,
    borderRadius: radius.medium,
    borderWidth: borderWidth.default,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  square: { borderRadius: 3 },
  note: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[8], borderRadius: radius.medium },
  play: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4 },
});
