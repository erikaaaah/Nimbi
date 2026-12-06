import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture, usePinchGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import type { PhotoCrop } from '@/lib/my-profile';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const CENTERED: PhotoCrop = { scale: 1, x: 0, y: 0 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Keeps the photo covering the whole circle: it can only move as far as the zoom allows. */
function bounded(c: PhotoCrop): PhotoCrop {
  const scale = clamp(c.scale, MIN_ZOOM, MAX_ZOOM);
  const room = (scale - 1) / 2;
  return { scale, x: clamp(c.x, -room, room), y: clamp(c.y, -room, room) };
}

/** A profile photo in its circle, zoomed and moved the way its owner adjusted it. */
export function ProfilePhoto({ uri, crop, size, label = 'Your profile photo' }: { uri: string; crop?: PhotoCrop; size: number; label?: string }) {
  const { c } = useTheme();
  const { scale, x, y } = bounded(crop ?? CENTERED);
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, borderColor: c.border }]} accessibilityLabel={label}>
      <Image
        source={{ uri }}
        resizeMode="cover"
        style={{ width: size, height: size, transform: [{ translateX: x * size }, { translateY: y * size }, { scale }] }}
      />
    </View>
  );
}

/**
 * Adjust photo: drag to move it, pinch (or use − and +) to zoom, then Done. The photo
 * itself isn't changed, only how it sits in the circle.
 */
export function PhotoAdjuster({
  uri,
  initial,
  visible,
  onCancel,
  onDone,
}: {
  uri: string;
  initial?: PhotoCrop;
  visible: boolean;
  onCancel: () => void;
  onDone: (crop: PhotoCrop) => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const FRAME = 280;
  const [crop, setCrop] = useState<PhotoCrop>(bounded(initial ?? CENTERED));
  // Where each gesture started, so moves and pinches are measured from there.
  const panFrom = useRef({ x: 0, y: 0 });
  const pinchFrom = useRef(1);
  // The latest crop, readable from gesture callbacks without going stale.
  const latest = useRef(crop);
  useEffect(() => {
    latest.current = crop;
  }, [crop]);

  // Gesture Handler instead of PanResponder: it tracks two fingers reliably, so drag and
  // pinch work together. runOnJS keeps the callbacks plain JavaScript (no worklets).
  const pan = usePanGesture({
    runOnJS: true,
    onActivate: () => {
      panFrom.current = { x: latest.current.x, y: latest.current.y };
    },
    onUpdate: (e) => {
      setCrop((cur) => bounded({ ...cur, x: panFrom.current.x + e.translationX / FRAME, y: panFrom.current.y + e.translationY / FRAME }));
    },
  });
  const pinch = usePinchGesture({
    runOnJS: true,
    onActivate: () => {
      pinchFrom.current = latest.current.scale;
    },
    onUpdate: (e) => {
      setCrop((cur) => bounded({ ...cur, scale: pinchFrom.current * e.scale }));
    },
  });
  const gestures = useSimultaneousGestures(pan, pinch);

  const zoomBy = (step: number) => setCrop((cur) => bounded({ ...cur, scale: cur.scale + step }));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel} onShow={() => setCrop(bounded(initial ?? CENTERED))}>
      {/* A Modal is its own window, so gestures inside it need their own root view. */}
      <GestureHandlerRootView style={styles.root}>
      <View style={[styles.screen, { backgroundColor: c.background, paddingTop: insets.top + space[16], paddingBottom: insets.bottom + space[16] }]}>
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" onPress={onCancel} hitSlop={12}>
            <Txt color="inkMuted">Cancel</Txt>
          </Pressable>
          <Txt variant="bodyStrong" accessibilityRole="header">
            Adjust photo
          </Txt>
          <Pressable accessibilityRole="button" onPress={() => setCrop(CENTERED)} hitSlop={12}>
            <Txt color="accentPressed">Reset</Txt>
          </Pressable>
        </View>

        <View style={styles.stage}>
          <GestureDetector gesture={gestures}>
            <View
              accessibilityLabel="Your photo. Zoom in, then drag to move it."
              style={[styles.frame, { width: FRAME, height: FRAME, borderRadius: FRAME / 2, borderColor: c.selected }]}>
              <ProfilePhoto uri={uri} crop={crop} size={FRAME - 8} />
            </View>
          </GestureDetector>
          <Txt variant="caption" color="inkMuted" style={styles.center}>
            Pinch, or use − and +, to zoom in. Then drag to move it.
          </Txt>
          <View style={styles.zoom}>
            <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" onPress={() => zoomBy(-0.25)} style={[styles.zoomButton, { borderColor: c.borderStrong }]}>
              <Txt variant="headingSmall">−</Txt>
            </Pressable>
            <Txt variant="caption" color="inkMuted" style={styles.zoomLabel}>
              {Math.round(crop.scale * 100)}%
            </Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" onPress={() => zoomBy(0.25)} style={[styles.zoomButton, { borderColor: c.borderStrong }]}>
              <Txt variant="headingSmall">+</Txt>
            </Pressable>
          </View>
        </View>

        <Button label="Done" block onPress={() => onDone(crop)} />
      </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  circle: { overflow: 'hidden', borderWidth: 1 },
  screen: { flex: 1, paddingHorizontal: space[24], gap: space[24] },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[16] },
  // The dashed Violet stitch around the circle, like the avatar patch on Profile.
  frame: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed' },
  center: { textAlign: 'center' },
  zoom: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  zoomButton: { width: 48, height: 48, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  zoomLabel: { minWidth: 48, textAlign: 'center' },
});
