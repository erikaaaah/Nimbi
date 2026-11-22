import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fairy } from '@/components/fairy';
import { MenuButton, Pill } from '@/components/top-bar';
import { Button, Card, Eyebrow, Placeholder, Screen, Small } from '@/components/ui';
import { Colors, MaxContentWidth, Spacing, Type } from '@/constants/theme';
import { studioRooms } from '@/data/mock';

type View_ = 'room' | 'list';

/** 02 · The Studio, first visit. Home base: the room's objects are the navigation. */
export default function StudioScreen() {
  const [view, setView] = useState<View_>('room');

  const header = (
    <View style={styles.headerOuter}>
      <View style={styles.header}>
        <MenuButton />
        <Text style={styles.headerTitle} accessibilityRole="header">
          The Studio
        </Text>
        <View style={styles.spacer} />
        <Pill label="Watch how it works · 90 sec" />
      </View>
      <View style={styles.tabs} accessibilityRole="tablist">
        <Tab label="Room list" active={view === 'list'} onPress={() => setView('list')} />
        <Tab label="Virtual Studio" active={view === 'room'} onPress={() => setView('room')} />
      </View>
    </View>
  );

  return (
    <View style={styles.fill}>
      <Screen header={header}>
        {view === 'room' ? <VirtualRoom /> : <RoomList />}

        <Eyebrow>{view === 'room' ? 'Let’s get started' : 'Start your first design'}</Eyebrow>
        <Button
          label="Create your first avatar"
          sublabel="Start with a person or pet, then design for them"
          onPress={() => router.push('/design')}
        />
      </Screen>
      <Fairy />
    </View>
  );
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

/** Wireframe of the illustrated room: one fixed angle, the dress form on the rug, labeled objects. */
function VirtualRoom() {
  return (
    <Placeholder caption="Virtual Studio · the room, one fixed angle" height={340}>
      <View style={styles.dressForm}>
        <View style={styles.formBody} />
        <View style={styles.formPole} />
        <View style={styles.rug} />
      </View>
      <RoomTag label="The trove" hint="Finished designs to start from" style={styles.tagTrove} />
      <RoomTag label="The bench" hint="Your avatars will wait here" style={styles.tagBench} />
      <Small style={styles.dragHint}>‹ Drag to look around the room ›</Small>
    </Placeholder>
  );
}

function RoomTag({ label, hint, style }: { label: string; hint: string; style: object }) {
  return (
    <View style={[styles.roomTag, style]}>
      <Text style={styles.roomTagLabel}>{label}</Text>
      <Text style={styles.roomTagHint}>{hint}</Text>
    </View>
  );
}

/** Accessible list version of the room: the same objects, in the same order. */
function RoomList() {
  return (
    <View style={styles.list}>
      <Pill label="read this page" inverted />
      <Small>List view · the same objects as the room, in the same order. Tap one to open it.</Small>
      {studioRooms.map((room) => (
        <Card
          key={room.key}
          title={room.name}
          subtitle={room.empty}
          dashed={'later' in room && room.later}
          onPress={room.key === 'bench' ? () => router.push('/design') : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: Colors.background },
  headerOuter: { alignItems: 'center', backgroundColor: Colors.background },
  header: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    minHeight: 52,
  },
  headerTitle: { ...Type.label, color: Colors.text, flexShrink: 0 },
  spacer: { flex: 1 },
  tabs: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: Colors.borderSoft,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.two, borderBottomWidth: 2, borderColor: 'transparent' },
  tabActive: { borderColor: Colors.text },
  tabLabel: { ...Type.small, color: Colors.textMuted },
  tabLabelActive: { color: Colors.text, fontWeight: '600' },
  list: { gap: Spacing.two, alignItems: 'stretch' },
  dressForm: { position: 'absolute', left: 0, right: 0, top: 70, alignItems: 'center' },
  formBody: {
    width: 64,
    height: 110,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: Colors.background,
  },
  formPole: { width: 2, height: 70, backgroundColor: Colors.border },
  rug: {
    width: 220,
    height: 50,
    borderRadius: 110,
    borderWidth: 1.5,
    borderColor: Colors.textMuted,
    marginTop: -24,
    zIndex: -1,
  },
  roomTag: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 4,
  },
  tagTrove: { left: Spacing.three, top: 150 },
  tagBench: { right: Spacing.two, top: 230 },
  roomTagLabel: { fontSize: 11, fontWeight: '600', color: Colors.text },
  roomTagHint: { fontSize: 10, color: Colors.textSecondary },
  dragHint: { position: 'absolute', bottom: Spacing.three, alignSelf: 'center' },
});
