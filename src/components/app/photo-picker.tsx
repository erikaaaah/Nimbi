import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, space } from '@/constants/tokens';

import { TextLink } from './blocks';
import { PhotoCamera } from './photo-camera';
import { Sheet } from './sheet';

/**
 * Adding a photo anywhere in the app (Figma O8b, O8g, O8h): a sheet with "Take a photo" and
 * "Choose from your photos". Taking one asks for the camera, then opens our camera; choosing
 * opens the phone's own picker. Render `ui` once, where a "camera is off" line can show,
 * and call `open()` from the button.
 *
 * - `selfie`: front camera with the face circle, and a square crop from the library.
 * - `multiple`: pick several from the library (the camera adds one at a time).
 */
export function usePhotoPicker({
  title,
  selfie,
  multiple,
  onPicked,
}: {
  title: string;
  selfie?: boolean;
  multiple?: boolean;
  onPicked: (uris: string[]) => void;
}) {
  const [sheet, setSheet] = useState(false);
  const [camera, setCamera] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // The phone's picker can't open while our sheet is still sliding away (iOS ignores it), so
  // close the sheet first and run the choice once it's gone.
  const after = useRef<(() => void) | null>(null);
  const closeThen = (run: () => void) => {
    after.current = run;
    setSheet(false);
    // iOS reports the end through onDismiss; elsewhere the sheet is gone after its slide.
    if (Platform.OS !== 'ios') setTimeout(dismissed, 350);
  };
  const dismissed = () => {
    const run = after.current;
    after.current = null;
    run?.();
  };

  const take = async () => {
    const perm = await Camera.requestCameraPermissionsAsync();
    if (!perm.granted) return setProblem('Camera is off for Hallola. You can choose from your photos instead.');
    setCamera(true);
  };
  const choose = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      ...(selfie ? { allowsEditing: true, aspect: [1, 1] as [number, number] } : {}),
      ...(multiple ? { allowsMultipleSelection: true, selectionLimit: 10 } : {}),
    });
    if (!r.canceled) onPicked(r.assets.map((a) => a.uri));
  };

  const open = () => {
    setProblem(null);
    setSheet(true);
  };

  const ui = (
    <>
      {problem ? (
        <Txt variant="caption" color="alert" accessibilityRole="alert">
          {problem}
        </Txt>
      ) : null}
      <PhotoCamera
        visible={camera}
        selfie={selfie}
        onClose={() => setCamera(false)}
        onTake={(uri) => {
          setCamera(false);
          onPicked([uri]);
        }}
      />
      {/* O8b: a centered title, two plain rows and Cancel. */}
      <Sheet visible={sheet} onClose={() => setSheet(false)} onDismiss={dismissed}>
        <Txt variant="headingSmall" accessibilityRole="header" style={styles.title}>
          {title}
        </Txt>
        <View>
          <SheetRow title="Take a photo" body="Uses your camera" onPress={() => closeThen(take)} />
          <SheetRow
            title="Choose from your photos"
            body={multiple ? 'Pick one or more from your library' : 'Pick one from your library'}
            onPress={() => closeThen(choose)}
          />
        </View>
        <TextLink center label="Cancel" onPress={() => setSheet(false)} />
      </Sheet>
    </>
  );

  return { open, ui };
}

function SheetRow({ title, body, onPress }: { title: string; body: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${body}`}
      onPress={onPress}
      style={[styles.row, { borderBottomColor: c.border }]}>
      <Txt variant="bodyStrong">{title}</Txt>
      <Txt color="inkMuted">{body}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center' },
  row: { paddingVertical: space[16], gap: 2, borderBottomWidth: borderWidth.default },
});
