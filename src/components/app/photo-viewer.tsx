import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  useExclusiveGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withDecay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { photoRatio, Thumb } from '@/components/app/blocks';
import { Txt } from '@/components/ds/theme';
import { shadow, space } from '@/constants/tokens';

const MAX_ZOOM = 5;
const DOUBLE_TAP_ZOOM = 2.5;
/** How far a swipe down (not zoomed in) has to go before the photo closes. */
const CLOSE_DISTANCE = 120;
const SPRING = { damping: 22, stiffness: 220, mass: 0.6 };

/**
 * A photo, full screen, that behaves like the iPhone Photos app:
 * spread or pinch to zoom around your fingers, drag to look around (it glides and stops at the
 * photo's edges), double-tap to zoom in where you tapped and again to zoom back out, and swipe
 * down to close when it isn't zoomed in. ✕ also closes it.
 *
 * Gestures run on the UI thread (Reanimated), so they follow your fingers without lag.
 */
export function PhotoViewer({ image, label, visible, onClose }: { image: ImageSourcePropType; label: string; visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  // The photo's size on screen at 1×: fitted inside the screen, like Photos.
  const ratio = photoRatio(image) ?? W / H;
  const fitW = W / H > ratio ? H * ratio : W;
  const fitH = W / H > ratio ? H : W / ratio;

  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const fade = useSharedValue(1);
  // Where the current gesture started.
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startFocalX = useSharedValue(0);
  const startFocalY = useSharedValue(0);

  const reset = () => {
    scale.value = 1;
    x.value = 0;
    y.value = 0;
    fade.value = 1;
  };

  /** How far the photo can move each way at a zoom, before an edge comes into view. */
  const room = (s: number) => {
    'worklet';
    return { x: Math.max(0, (fitW * s - W) / 2), y: Math.max(0, (fitH * s - H) / 2) };
  };
  /** Past an edge, the photo moves at a third of the finger's speed: the rubber-band feel. */
  const rubber = (v: number, limit: number) => {
    'worklet';
    if (v > limit) return limit + (v - limit) / 3;
    if (v < -limit) return -limit + (v + limit) / 3;
    return v;
  };
  /** Settle back inside the limits: zoom between 1× and the max, edges never showing. */
  const settle = () => {
    'worklet';
    const s = Math.min(MAX_ZOOM, Math.max(1, scale.value));
    const r = room(s);
    scale.value = withSpring(s, SPRING);
    x.value = withSpring(Math.min(r.x, Math.max(-r.x, x.value)), SPRING);
    y.value = withSpring(Math.min(r.y, Math.max(-r.y, y.value)), SPRING);
  };

  const pinch = usePinchGesture({
    onActivate: (e) => {
      'worklet';
      startScale.value = scale.value;
      startX.value = x.value;
      startY.value = y.value;
      startFocalX.value = e.focalX - W / 2;
      startFocalY.value = e.focalY - H / 2;
    },
    onUpdate: (e) => {
      'worklet';
      // Zoom with a little give past the limits, as Photos does, then spring back on release.
      const raw = startScale.value * e.scale;
      const s = raw < 1 ? 1 - (1 - raw) / 2 : raw > MAX_ZOOM ? MAX_ZOOM + (raw - MAX_ZOOM) / 3 : raw;
      const k = s / startScale.value;
      // Keep the spot between your fingers under your fingers, and follow them as they move.
      const fx = e.focalX - W / 2;
      const fy = e.focalY - H / 2;
      scale.value = s;
      x.value = fx - (startFocalX.value - startX.value) * k;
      y.value = fy - (startFocalY.value - startY.value) * k;
    },
    onDeactivate: () => {
      'worklet';
      settle();
    },
  });

  const pan = usePanGesture({
    maxPointers: 1,
    onActivate: () => {
      'worklet';
      startX.value = x.value;
      startY.value = y.value;
    },
    onUpdate: (e) => {
      'worklet';
      if (scale.value <= 1.01) {
        // Not zoomed in: a drag down pulls the photo away to close it.
        y.value = Math.max(0, e.translationY);
        x.value = e.translationX / 3;
        fade.value = 1 - Math.min(0.6, y.value / 400);
        return;
      }
      const r = room(scale.value);
      x.value = rubber(startX.value + e.translationX, r.x);
      y.value = rubber(startY.value + e.translationY, r.y);
    },
    onDeactivate: (e) => {
      'worklet';
      if (scale.value <= 1.01) {
        if (y.value > CLOSE_DISTANCE || e.velocityY > 900) {
          fade.value = withTiming(0, { duration: 150 });
          y.value = withTiming(H, { duration: 200 }, () => {
            scheduleOnRN(onClose);
          });
        } else {
          x.value = withSpring(0, SPRING);
          y.value = withSpring(0, SPRING);
          fade.value = withTiming(1);
        }
        return;
      }
      // Glide with the finger's speed and stop at the photo's edges.
      const r = room(scale.value);
      if (Math.abs(x.value) > r.x || Math.abs(y.value) > r.y) return settle();
      x.value = withDecay({ velocity: e.velocityX, clamp: [-r.x, r.x] });
      y.value = withDecay({ velocity: e.velocityY, clamp: [-r.y, r.y] });
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      'worklet';
      if (scale.value > 1.01) {
        scale.value = withSpring(1, SPRING);
        x.value = withSpring(0, SPRING);
        y.value = withSpring(0, SPRING);
        return;
      }
      // Zoom in on the spot you tapped.
      const r = room(DOUBLE_TAP_ZOOM);
      const tx = -(e.x - W / 2) * (DOUBLE_TAP_ZOOM - 1);
      const ty = -(e.y - H / 2) * (DOUBLE_TAP_ZOOM - 1);
      scale.value = withSpring(DOUBLE_TAP_ZOOM, SPRING);
      x.value = withSpring(Math.min(r.x, Math.max(-r.x, tx)), SPRING);
      y.value = withSpring(Math.min(r.y, Math.max(-r.y, ty)), SPRING);
    },
  });

  const gestures = useExclusiveGestures(doubleTap, useSimultaneousGestures(pinch, pan));

  const photoStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} onShow={reset} statusBarTranslucent>
      {/* A Modal is its own window, so gestures inside it need their own root view. */}
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: shadow.photoBackdrop }, backdropStyle]} />
        <GestureDetector gesture={gestures}>
          <Animated.View style={styles.stage} accessibilityLabel={`${label}. Spread two fingers to zoom in, pinch to zoom out, drag to look around.`}>
            <Animated.View style={[{ width: fitW, height: fitH }, photoStyle]}>
              <Image source={image as never} contentFit="contain" transition={0} style={styles.fill} />
            </Animated.View>
          </Animated.View>
        </GestureDetector>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close photo"
          onPress={onClose}
          hitSlop={12}
          style={[styles.close, { top: insets.top + space[12] }]}>
          <Txt variant="headingSmall" style={{ color: shadow.onPhoto }}>
            ✕
          </Txt>
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  );
}

/**
 * A post's photo you can open full screen: tap it, or start spreading your fingers on it.
 * Falls back to the plain labeled placeholder when there's no photo.
 */
export function ZoomablePhoto({ image, label, height, fit }: { image?: ImageSourcePropType; label: string; height?: number; fit?: { min: number; max: number } }) {
  const [open, setOpen] = useState(false);
  const pinch = usePinchGesture({
    runOnJS: true,
    onActivate: () => setOpen(true),
  });
  if (!image) return <Thumb label={label} height={height} fit={fit} />;
  return (
    <>
      <GestureHandlerRootView>
        <GestureDetector gesture={pinch}>
          <Pressable accessibilityRole="imagebutton" accessibilityLabel={label} accessibilityHint="Opens the photo full screen to zoom in" onPress={() => setOpen(true)}>
            <Thumb image={image} label={label} height={height} fit={fit} />
          </Pressable>
        </GestureDetector>
      </GestureHandlerRootView>
      {/* Mounted only while open: the viewer's gestures hold animated values, and keeping it mounted
          behind every post made Reanimated warn about reading them on each render. */}
      {open ? <PhotoViewer image={image} label={label} visible onClose={() => setOpen(false)} /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stage: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  fill: { width: '100%', height: '100%' },
  close: { position: 'absolute', right: space[16], width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
