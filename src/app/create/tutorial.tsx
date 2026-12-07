import { Camera } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { ChipChoice, FieldLabel, Panel, TextLink } from '@/components/app/blocks';
import { ContentField } from '@/components/app/content-field';
import { usePhotoPicker } from '@/components/app/photo-picker';
import { SEAM_TINT, SeamPanel } from '@/components/app/stitch';
import { TagsField } from '@/components/app/tags-field';
import { VideoTile } from '@/components/app/video-tile';
import { Texture } from '@/components/ds/art';
import { Button, Input } from '@/components/ds/controls';
import { ChevronRight } from '@/components/ds/icons';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useInteraction, useTheme } from '@/components/ds/theme';
import { borderWidth, radius, space, type } from '@/constants/tokens';
import { isVideoLink, publishTutorial, type TutorialVideo } from '@/lib/my-tutorials';

type Step = { text: string; photo: string | null };
const blankStep = (): Step => ({ text: '', photo: null });

/** One way to add the video: a title, a line under it and a ›. */
function VideoWay({ title, body, onPress, first }: { title: string; body: string; onPress: () => void; first?: boolean }) {
  const { c } = useTheme();
  const { state, handlers } = useInteraction();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      {...handlers}
      style={[styles.way, !first && { borderTopWidth: borderWidth.default, borderTopColor: c.border }, state === 'pressed' && { backgroundColor: c.subtle }]}>
      <View style={styles.flex}>
        <Txt variant="bodyStrong">{title}</Txt>
        <Txt variant="caption" color="inkMuted">
          {body}
        </Txt>
      </View>
      <ChevronRight color={c.inkMuted} size={16} />
    </Pressable>
  );
}

/** A plain box that adds a photo, or shows the one added. */
function PhotoBox({ uri, label, onPress, style, children }: { uri: string | null; label: string; onPress: () => void; style: object; children?: ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={uri ? `${label}. Change` : label} onPress={onPress} style={[styles.photoBox, { backgroundColor: c.subtle }, style]}>
      {uri ? <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : children}
    </Pressable>
  );
}

/**
 * P7 · Share a tutorial: a cover photo of the finished piece, a video (upload, record or link),
 * then the steps, each with an optional photo, and the details below the seam. Starts blank.
 * Publishing saves it to your tutorials, where Search finds it.
 */
export default function ShareTutorialScreen() {
  const { c } = useTheme();
  const [cover, setCover] = useState<string | null>(null);
  const [video, setVideo] = useState<TutorialVideo | undefined>();
  const [link, setLink] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [steps, setSteps] = useState<Step[]>([blankStep()]);
  const [level, setLevel] = useState<string | null>(null);
  const [need, setNeed] = useState<string[]>([]);
  const [time, setTime] = useState('');
  const [content, setContent] = useState('General');

  const coverPicker = usePhotoPicker({ title: 'Cover photo', onPicked: (uris) => uris[0] && setCover(uris[0]) });
  // Which step's photo is being picked.
  const [photoFor, setPhotoFor] = useState<number | null>(null);
  const stepPicker = usePhotoPicker({
    title: 'Step photo',
    onPicked: (uris) => {
      if (photoFor !== null && uris[0]) setSteps((all) => all.map((s, i) => (i === photoFor ? { ...s, photo: uris[0] } : s)));
    },
  });
  const setStepText = (i: number, text: string) => setSteps((all) => all.map((s, j) => (j === i ? { ...s, text } : s)));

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
  // "Link a video" pastes a copied YouTube or Vimeo link straight in.
  const paste = async () => {
    const text = ((await Clipboard.getStringAsync().catch(() => '')) ?? '').trim();
    const url = text.match(/https?:\/\/\S+/)?.[0] ?? text;
    if (!isVideoLink(url)) return setProblem('Nothing to paste. On YouTube or Vimeo, tap Share, then Copy link, and come back. Or type the link below.');
    applyLink(url);
  };
  const linkError = link.trim() && !isVideoLink(link.trim()) ? 'That doesn’t look like a YouTube or Vimeo link.' : undefined;

  const written = steps.filter((s) => s.text.trim());
  const publish = async () => {
    const t = await publishTutorial({
      title: title.trim(),
      cover: cover ?? undefined,
      video,
      steps: written.map((s) => s.text.trim()),
      stepPhotos: written.map((s) => s.photo),
      level: level ?? undefined,
      need,
      time: time.trim() || undefined,
      content,
    });
    router.replace({ pathname: '/create/posted', params: { kind: 'tutorial', id: t.id } });
  };

  return (
    <AppScreen title="Share a tutorial" background={<Texture name="linenPale" flat tint={SEAM_TINT.top} style={StyleSheet.absoluteFill} />}>
      {/* The cover photo is pinned to the board: one level pin just inside its top edge. */}
      <View>
        <PhotoBox uri={cover} label="Add a cover photo of the finished piece" onPress={coverPicker.open} style={styles.cover}>
          <Txt color="inkMuted">+ Cover photo of the finished piece</Txt>
        </PhotoBox>
        <SewingPin size={72} angle={0} style={styles.pin} />
      </View>
      {coverPicker.ui}

      <FieldLabel quiet>Video · recommended</FieldLabel>
      <Txt variant="caption" color="inkMuted">
        Most people learn faster watching. Add one any of these ways.
      </Txt>
      {video ? (
        <>
          <VideoTile video={video} height={190} />
          <TextLink
            label="Remove video"
            tone="alert"
            underline={false}
            onPress={() => {
              setVideo(undefined);
              setLink('');
            }}
          />
        </>
      ) : null}
      <Panel style={styles.ways}>
        <VideoWay title="Upload a video" body="From your phone's photos" onPress={upload} first />
        <VideoWay title="Record a video" body="Uses your camera and microphone" onPress={record} />
        <VideoWay title="Link a video" body="YouTube or Vimeo" onPress={paste} />
      </Panel>
      <Input
        label="Video link"
        hideLabel
        placeholder="Paste a YouTube or Vimeo link"
        value={link}
        onChangeText={applyLink}
        error={linkError}
        inputProps={{ autoCapitalize: 'none', autoCorrect: false, keyboardType: 'url' }}
      />
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}

      <FieldLabel quiet>Title</FieldLabel>
      <Input label="Title" hideLabel value={title} onChangeText={setTitle} />

      <FieldLabel quiet>Steps</FieldLabel>
      {steps.map((s, i) => (
        <Panel key={i} style={styles.step}>
          <PhotoBox
            uri={s.photo}
            label={`Add a photo for step ${i + 1}`}
            onPress={() => {
              setPhotoFor(i);
              stepPicker.open();
            }}
            style={styles.stepPhoto}>
            <Txt variant="caption" color="inkMuted">
              + Photo
            </Txt>
          </PhotoBox>
          <TextInput
            accessibilityLabel={`Step ${i + 1}`}
            placeholder={`Step ${i + 1} · what to do`}
            placeholderTextColor={c.inkMuted}
            value={s.text}
            onChangeText={(t) => setStepText(i, t)}
            multiline
            style={[type.body, styles.stepText, { color: c.ink }]}
          />
          {steps.length > 1 ? (
            <TextLink label="Remove" tone="inkMuted" underline={false} onPress={() => setSteps(steps.filter((_, j) => j !== i))} />
          ) : null}
        </Panel>
      ))}
      {stepPicker.ui}
      <TextLink label="+ Add a step" underline={false} onPress={() => setSteps([...steps, blankStep()])} />

      {/* Two fabrics, as on Share work: the tutorial above, its details below the seam. */}
      <SeamPanel>
        <Txt variant="bodyStrong" accessibilityRole="header">
          Details
        </Txt>
        <FieldLabel quiet>Level</FieldLabel>
        <ChipChoice options={['Beginner', 'Intermediate', 'Advanced']} value={level} onChange={(o) => setLevel(level === o ? null : o)} />
        <TagsField quiet label="What you'll need" value={need} onChange={setNeed} />
        <FieldLabel quiet>About how long</FieldLabel>
        <Input label="About how long" hideLabel value={time} onChangeText={setTime} />
        <ContentField value={content} onChange={setContent} />

        <Button label="Publish tutorial" block disabled={!title.trim() || written.length === 0} onPress={publish} />
      </SeamPanel>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  pin: { position: 'absolute', top: -2, right: space[12] },
  photoBox: { borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cover: { height: 180 },
  // The three ways sit in one card, divided by rules.
  ways: { paddingVertical: 0, gap: 0 },
  way: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[16] },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  stepPhoto: { width: 64, height: 64 },
  stepText: { flex: 1, alignSelf: 'center', paddingVertical: space[8], maxHeight: 120 },
});
