import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Thumb } from '@/components/app/blocks';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { clock, youtubeId, type TutorialVideo } from '@/lib/my-tutorials';

/**
 * A tutorial's video. A YouTube link shows its real thumbnail and opens in YouTube; Vimeo opens
 * in the browser. A video from the phone shows as a play tile with its length (playing it inside
 * the app needs the expo-video package).
 */
export function VideoTile({ video, label = 'Video', height = 200 }: { video?: TutorialVideo; label?: string; height?: number }) {
  const { c } = useTheme();
  if (!video) return <Thumb label={label} height={height} />;
  const id = video.kind === 'link' ? youtubeId(video.url) : null;
  const caption = video.kind === 'link' ? (id ? 'Watch on YouTube ↗' : 'Watch on Vimeo ↗') : `Your video${video.seconds ? ` · ${clock(video.seconds)}` : ''}`;
  return (
    <Pressable
      accessibilityRole={video.kind === 'link' ? 'link' : 'image'}
      accessibilityLabel={caption}
      disabled={video.kind !== 'link'}
      onPress={() => (video.kind === 'link' ? Linking.openURL(video.url).catch(() => {}) : undefined)}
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
