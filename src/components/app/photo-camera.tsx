import { CameraView, type CameraType } from 'expo-camera';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FlipCameraIcon } from '@/components/ds/icons';
import { Txt } from '@/components/ds/theme';
import { palette, shadow, space } from '@/constants/tokens';

/**
 * The in-app camera, full screen: "Camera on" while it's live, then Cancel, the shutter and
 * flip. The front camera (O8h) shows a dotted circle to put your face in; the back camera
 * (O8k) a dashed one to line things up in. `selfie` starts on the front camera; otherwise it
 * starts on the back, for photos of things you've made. Always dark, like a camera, in light
 * and dark mode. Ask for camera permission before opening it (O8g); `usePhotoPicker` does that.
 */
export function PhotoCamera({
  visible,
  onClose,
  onTake,
  selfie,
}: {
  visible: boolean;
  onClose: () => void;
  onTake: (uri: string) => void;
  selfie?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const camera = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>(selfie ? 'front' : 'back');
  const front = facing === 'front';
  const [ready, setReady] = useState(false);
  const [taking, setTaking] = useState(false);

  const close = () => {
    setReady(false);
    onClose();
  };
  const shoot = async () => {
    if (!camera.current || !ready || taking) return;
    setTaking(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) onTake(photo.uri);
    } finally {
      setTaking(false);
      setReady(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close} statusBarTranslucent>
      <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, space[16]) }]}>
        <Txt variant="caption" style={styles.hint}>
          {front ? 'Center your face in the circle' : 'Line it up in the circle'}
        </Txt>
        <View style={styles.viewfinder}>
          {/* Only mounted while open: one camera preview at a time. */}
          {visible ? (
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing={facing}
              mirror={facing === 'front'}
              onCameraReady={() => setReady(true)}
            />
          ) : null}
          <View
            style={front ? styles.faceGuide : styles.lineUpGuide}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          {ready ? (
            <View style={styles.live} accessibilityLiveRegion="polite">
              <View style={styles.dot} />
              <Txt variant="caption" style={styles.light}>
                Camera on
              </Txt>
            </View>
          ) : null}
        </View>
        <View style={styles.controls}>
          <Pressable accessibilityRole="button" onPress={close} hitSlop={12} style={styles.side}>
            <Txt style={styles.light}>Cancel</Txt>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            aria-disabled={!ready}
            onPress={shoot}
            style={({ pressed }) => [styles.shutter, { opacity: !ready ? 0.5 : pressed ? 0.8 : 1 }]}
          />
          <View style={[styles.side, styles.right]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={facing === 'front' ? 'Switch to the back camera' : 'Switch to the front camera'}
              onPress={() => {
                setReady(false);
                setFacing(facing === 'front' ? 'back' : 'front');
              }}
              style={styles.flip}>
              <FlipCameraIcon color={palette.night} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.night },
  hint: { color: palette.white, textAlign: 'center', paddingVertical: space[24] },
  viewfinder: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  // O8k: a 240 pt dashed circle in the middle.
  lineUpGuide: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.white,
  },
  // O8h: a 252 pt dotted circle, a little above the middle.
  faceGuide: {
    width: 252,
    height: 252,
    borderRadius: 126,
    borderWidth: 3,
    borderStyle: 'dotted',
    borderColor: palette.white,
    marginBottom: space[48],
  },
  live: {
    position: 'absolute',
    bottom: space[16],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    paddingHorizontal: space[12],
    paddingVertical: space[4],
    borderRadius: 15,
    backgroundColor: shadow.scrimBottom,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.chartreuse },
  light: { color: palette.white },
  controls: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[24], paddingTop: space[32] },
  side: { flex: 1 },
  right: { alignItems: 'flex-end' },
  shutter: { width: 72, height: 72, borderRadius: 36, backgroundColor: palette.white },
  flip: { width: 52, height: 52, borderRadius: 26, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center' },
});
