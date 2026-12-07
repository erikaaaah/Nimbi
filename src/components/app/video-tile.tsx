import { useVideoPlayer, VideoView } from 'expo-video';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Thumb } from '@/components/app/blocks';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { youtubeId, type TutorialVideo } from '@/lib/my-tutorials';

/**
 * A tutorial's video. A video from the phone (uploaded or recorded) plays right here, with the
 * usual controls and full screen. A YouTube link shows its real thumbnail and opens in YouTube;
 * Vimeo opens in the browser.
 */
export function VideoTile({ video, label = 'Video', height = 200 }: { video?: TutorialVideo; label?: string; height?: number }) {
  const { c } = useTheme();
  if (!video) return <Thumb label={label} height={height} />;
  if (video.kind === 'file') return <PhoneVideo uri={video.uri} height={height} />;
  const id = youtubeId(video.url);
  const caption = id ? 'Watch on YouTube ↗' : 'Watch on Vimeo ↗';
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={caption}
      onPress={() => Linking.openURL(video.url).catch(() => {})}
      style={[styles.box, { height, backgroundColor: c.ink }]}>
      {id ? <Image source={{ uri: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
      <View style={[styles.play, { backgroundColor: c.accent }]}>
        <Txt style={{ color: c.onAccent, fontSize: 22, lineHeight: 26 }}>▶</Txt>
      </View>
      <View style={[styles.caption, { backgroundColor: c.surface }]}>
        <Txt variant="caption">{caption}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.medium, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  play: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingLeft: 4 },
  caption: { position: 'absolute', left: space[8], bottom: space[8], paddingHorizontal: space[8], paddingVertical: 2, borderRadius: radius.small },
});

/** Plays a video file from this phone. Starts paused on its first frame. */
function PhoneVideo({ uri, height }: { uri: string; height: number }) {
  const { c } = useTheme();
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
  });
  return (
    <View style={[styles.box, { height, backgroundColor: c.ink }]}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="contain" nativeControls />
    </View>
  );
}
