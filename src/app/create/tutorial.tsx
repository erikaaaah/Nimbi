import { Camera } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, ChoiceCard, FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { Texture } from '@/components/ds/art';
import { TagsField } from '@/components/app/tags-field';
import { VideoTile } from '@/components/app/video-tile';
import { Button, Input } from '@/components/ds/controls';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt } from '@/components/ds/theme';
import { space } from '@/constants/tokens';
import { isVideoLink, publishTutorial, type TutorialVideo } from '@/lib/my-tutorials';

/**
 * P7 · Share a tutorial: a video first (upload, record or link), then steps, level, what you'll
 * need and time. Starts blank. Publishing saves it to your tutorials, where Search finds it.
 */
export default function ShareTutorialScreen() {
  const [video, setVideo] = useState<TutorialVideo | undefined>();
  const [link, setLink] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState<string[]>([]);
  const [newStep, setNewStep] = useState('');
  const [level, setLevel] = useState<string | null>(null);
  const [need, setNeed] = useState<string[]>([]);
  const [time, setTime] = useState('');

  const fromPhone = async (r: ImagePicker.ImagePickerResult) => {
    if (r.canceled) return;
    const a = r.assets[0];
    setVideo({ kind: 'file', uri: a.uri, seconds: a.duration ? a.duration / 1000 : undefined });
    setLink('');
    setProblem(null);
  };
  const upload = async () => fromPhone(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], videoMaxDuration: 1800 }));
  const record = async () => {
    const cam = await Camera.requestCameraPermissionsAsync();
    const mic = await Camera.requestMicrophonePermissionsAsync();
    if (!cam.granted || !mic.granted) return setProblem('Camera or microphone is off for Hallola. You can upload a video from your photos instead.');
    fromPhone(await ImagePicker.launchCameraAsync({ mediaTypes: ['videos'], videoMaxDuration: 600 }));
  };
  const applyLink = (t: string) => {
    setLink(t);
    const url = t.trim();
    if (isVideoLink(url)) {
      setVideo({ kind: 'link', url });
      setProblem(null);
    } else if (video?.kind === 'link') setVideo(undefined);
  };
  const paste = async () => {
    const text = ((await Clipboard.getStringAsync().catch(() => '')) ?? '').trim();
    const url = text.match(/https?:\/\/\S+/)?.[0] ?? text;
    if (!isVideoLink(url)) return setProblem('Nothing to paste. On YouTube, tap Share, then Copy link, and come back.');
    applyLink(url);
  };
  const linkError = link.trim() && !isVideoLink(link.trim()) ? 'That doesn’t look like a YouTube or Vimeo link.' : undefined;

  const publish = async () => {
    const t = await publishTutorial({ title: title.trim(), video, steps, level: level ?? undefined, need, time: time.trim() || undefined });
    router.replace({ pathname: '/create/posted', params: { kind: 'tutorial', id: t.id } });
  };

  return (
    <AppScreen title="Share a tutorial" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      {/* The video is pinned to the board: one level pin just inside its top edge. */}
      <View>
        <VideoTile video={video} label="Your video shows here" height={190} />
        <SewingPin size={72} angle={0} style={styles.pin} />
      </View>
      <FieldLabel>Video · recommended</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        Most people learn faster watching. Add one any of these ways.
      </Txt>
      <ChoiceCard title="Upload a video" body="From your phone's photos" onPress={upload} />
      <ChoiceCard title="Record a video" body="Uses your camera and microphone" onPress={record} />
      <Input
        label="Or link a video"
        placeholder="Paste a YouTube or Vimeo link"
        value={link}
        onChangeText={applyLink}
        error={linkError}
        inputProps={{ autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' }}
      />
      <View style={styles.row}>
        <TextLink label="Paste" underline={false} onPress={paste} />
        {video ? (
          <TextLink
            label="Remove video"
            tone="alert"
            underline={false}
            onPress={() => {
              setVideo(undefined);
              setLink('');
            }}
          />
        ) : null}
      </View>
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}

      <Input label="Title" value={title} onChangeText={setTitle} />

      <FieldLabel>Steps</FieldLabel>
      {steps.length === 0 ? (
        <Txt variant="caption" color="inkMuted">
          One thing per step, in order. Add as many as you need.
        </Txt>
      ) : null}
      {steps.map((s, i) => (
        <Panel key={`${i}${s}`} style={styles.step}>
          <Txt variant="bodyStrong">{i + 1}</Txt>
          <Txt style={styles.flex}>{s}</Txt>
          <TextLink label="Remove" tone="alert" underline={false} onPress={() => setSteps(steps.filter((_, j) => j !== i))} />
        </Panel>
      ))}
      <View style={styles.addRow}>
        <View style={styles.flex}>
          <Input label="+ Add a step" value={newStep} onChangeText={setNewStep} />
        </View>
        <Button
          label="Add"
          variant="secondary"
          disabled={!newStep.trim()}
          onPress={() => {
            setSteps([...steps, newStep.trim()]);
            setNewStep('');
          }}
        />
      </View>

      {/* Two fabrics, as on Share work: the tutorial above, its details below the seam. */}
      <SeamPanel>
      <Txt variant="bodyStrong" accessibilityRole="header">
        Details
      </Txt>
      <FieldLabel>Level</FieldLabel>
      <ChipChoice options={['Beginner', 'Intermediate', 'Advanced']} value={level} onChange={(o) => setLevel(level === o ? null : o)} />
      <TagsField label="What you'll need" value={need} onChange={setNeed} />
      <Input label="About how long" value={time} onChangeText={setTime} />

      <Button label="Publish tutorial" block disabled={!title.trim() || steps.length === 0} onPress={publish} />
      </SeamPanel>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pin: { position: 'absolute', top: -2, right: space[12] },
  row: { flexDirection: 'row', gap: space[16] },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space[12] },
});
