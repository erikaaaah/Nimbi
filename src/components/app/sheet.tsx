import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt, useTheme } from '@/components/ds/theme';
import { radius, screenMargin, shadow, space } from '@/constants/tokens';

import { MAX_WIDTH } from './app-screen';

/**
 * A bottom sheet: slides up over a dimmed screen, with a grabber, a title and an optional
 * note. Tap outside or swipe the system back gesture to close.
 */
export function Sheet({
  visible,
  onClose,
  title,
  note,
  footer,
  children,
  onDismiss,
  center,
}: {
  visible: boolean;
  onClose: () => void;
  /** iOS: called once the sheet has finished sliding away. */
  onDismiss?: () => void;
  title?: string;
  note?: string;
  footer?: ReactNode;
  children: ReactNode;
  /** Centre the title and note, for a sheet that asks one question. */
  center?: boolean;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onDismiss={onDismiss} statusBarTranslucent>
      {/* The sheet rises with the keyboard, so a field inside it is never hidden. */}
      <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: shadow.scrimBottom }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, space[16]) },
          ]}
          accessibilityViewIsModal>
          <View style={[styles.grabber, { backgroundColor: c.border }]} />
          <ScrollView contentContainerStyle={styles.body} bounces={false} keyboardShouldPersistTaps="handled">
            {title ? (
              <Txt variant="headingSmall" accessibilityRole="header" style={center && styles.centerText}>
                {title}
              </Txt>
            ) : null}
            {note ? (
              <Txt color="inkMuted" style={[center && styles.centerText, center && !!title && styles.tuckedNote]}>
                {note}
              </Txt>
            ) : null}
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    maxHeight: '85%',
    borderTopLeftRadius: radius.large + 6,
    borderTopRightRadius: radius.large + 6,
    paddingTop: space[12],
  },
  grabber: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: space[8] },
  body: { paddingHorizontal: screenMargin, paddingBottom: space[16], gap: space[12] },
  centerText: { textAlign: 'center' },
  // A centred question and its note read as one block.
  tuckedNote: { marginTop: -space[8] },
  footer: { paddingHorizontal: screenMargin, flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
