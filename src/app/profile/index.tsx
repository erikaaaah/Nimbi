import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { AppScreen, HeaderIcons } from '@/components/app/app-screen';
import { Avatar, Banner, FieldLabel, ListRow, TextLink, Thumb } from '@/components/app/blocks';
import { SavedPosts } from '@/components/app/saved-posts';
import { ProfilePhoto } from '@/components/app/profile-photo';
import { Sheet } from '@/components/app/sheet';
import { Texture } from '@/components/ds/art';
import { Button } from '@/components/ds/controls';
import { SewnButton } from '@/components/ds/icons';
import { SewingPin } from '@/components/ds/sewing-pin';
import { Txt, useTheme } from '@/components/ds/theme';
import { radius, space } from '@/constants/tokens';
import { deals } from '@/data/conversations';
import { photos } from '@/data/hallola';
import { useBought } from '@/lib/bought';
import { getLastPost } from '@/lib/last-post';
import { type MyProfile, type Socials, socialUrl, useMyProfile } from '@/lib/my-profile';
import { useMyProjects, type MyProject } from '@/lib/my-projects';
import { useSaves } from '@/lib/saves';

// The tabs that matter most get the big row; the rest sit in a quiet line under it.
const SAM_TABS = ['Work', 'Projects · 2', 'Collection', 'Shop · 4'];
const SAM_MORE_TABS = ['Swap · 2', 'Tools · 3', 'Reviews'];
const SAM_WORK = ['Armor', 'Workspace', 'Armor', 'Mask', 'Armor', 'Prop'];
const MY_TABS = ['Work', 'Projects', 'Collection', 'Shop'];
const MY_MORE_TABS = ['Swap', 'Tools', 'Reviews'];
/** mj__rose's demo account: her leftover foam, up for swap. */
const ROSE_SWAPS = [{ label: 'Leftover foam sheets, 11 colors', image: photos.roseFoamSheets }];

/** Sam Ortega, the maker from the Figma screens: what Profile shows when nobody is logged in. */
const SAM: MyProfile = {
  name: 'Sam Ortega',
  studio: 'Ortega Props',
  area: 'Oakland',
  level: 'Professional',
  bio: 'Foam armor and props for cosplay and theater. I love a weird brief.',
  skills: ['Heat forming', 'Weathering', 'Sealing'],
  socials: { Instagram: 'https://instagram.com/ortegaprops', TikTok: 'https://www.tiktok.com/', YouTube: 'https://www.youtube.com/' },
};

/**
 * PR1 · Your profile (Figma v4 EH): three zones with room between them.
 *  1. Who you are, on a linen swatch: a stitched avatar patch, name, bio, links, skills, commissions.
 *  2. What you can do: Edit profile, Share something, and More (Your shop, Fit models).
 *  3. Your work: one scrolling row of tabs with a hand-drawn underline, and photo swatches held by a sewing pin.
 * Logged in, it shows what you entered in onboarding and Edit profile; logged out, Sam's demo.
 */
const NUDGE_KEY = 'profile.toolsNudgeDismissed';

export default function ProfileScreen() {
  const { c } = useTheme();
  const [tab, setTab] = useState('Work');
  const [more, setMore] = useState(false);
  const [links, setLinks] = useState(false);
  const [nudge, setNudge] = useState(false);
  const { signedIn, profile } = useMyProfile();
  const demo = signedIn === false;
  const me = demo ? SAM : profile;
  const about = [me.studio, me.area, me.level].filter(Boolean).join(' · ');
  const socials = (Object.entries(me.socials ?? {}) as [keyof Socials, string][]).filter(([, v]) => v?.trim());
  // Your own projects, the same ones as in the Projects tab: the finished photo, else the first piece photo.
  const { projects } = useMyProjects();
  const tabs = demo ? SAM_TABS : MY_TABS.map((t) => (t === 'Projects' && projects.length ? `Projects · ${projects.length}` : t));
  const moreTabs = demo ? SAM_MORE_TABS : MY_MORE_TABS;
  const last = demo ? null : getLastPost();

  // The "add your tools" nudge shows until it's dismissed on this phone.
  useEffect(() => {
    AsyncStorage.getItem(NUDGE_KEY)
      .then((v) => setNudge(v !== '1'))
      .catch(() => setNudge(true));
  }, []);
  const dismissNudge = () => {
    setNudge(false);
    AsyncStorage.setItem(NUDGE_KEY, '1').catch(() => {});
  };

  const openTab = (t: string) => (t === 'Reviews' ? router.push('/profile/reviews') : t.startsWith('Shop') ? router.push('/profile/shop') : setTab(t));
  const go = (path: '/profile/shop' | '/fit-models') => {
    setMore(false);
    router.push(path);
  };

  const work: { label: string; image?: Parameters<typeof Thumb>[0]['image']; open?: () => void }[] = demo
    ? (tab === 'Work' ? SAM_WORK : Array.from({ length: Number(tab.split('· ')[1] ?? 3) }, () => tab.split(' ')[0])).map((label) => ({ label, image: undefined }))
    : tab === 'Work' && last
      ? [{ label: last.title, image: last.photo ? { uri: last.photo } : undefined }]
      : tab.startsWith('Projects')
        ? projects.map((p) => ({ label: p.name, image: projectPhoto(p), open: () => openProject(p) }))
        : tab === 'Swap' && me.name === 'mj__rose'
        ? ROSE_SWAPS
        : [];

  return (
    <AppScreen title="Profile" tab="profile" home gap={space[32]} right={<HeaderIcons account />}>
      <Stack.Screen options={{ animation: 'none' }} />
      {signedIn === null ? null : (
        <>
          {/* 1 · Who you are */}
          <Texture name="linen" seam style={styles.swatch}>
            <View style={styles.head}>
              {demo ? (
                <Avatar person="sam" size={72} />
              ) : me.photo ? (
                <ProfilePhoto uri={me.photo} crop={me.photoCrop} size={72} />
              ) : (
                <Avatar name={me.name || '?'} size={72} />
              )}
              <View style={styles.flex}>
                <Txt variant="heading" accessibilityRole="header">
                  {me.name || 'Your name'}
                </Txt>
                {about ? (
                  <Txt variant="caption" color="inkMuted">
                    {about}
                  </Txt>
                ) : null}
                <Txt variant="caption" color="inkMuted">
                  {demo ? '4.3 ★ (11) · 23 deals' : 'New on Hallola'}
                </Txt>
              </View>
            </View>
            {me.bio ? (
              <Txt>{me.bio}</Txt>
            ) : (
              <TextLink label="Add a bio so people know what you make" underline={false} onPress={() => router.push('/profile/edit')} />
            )}
            {me.skills?.length ? (
              <Txt variant="caption" color="inkMuted">
                {me.skills.join('  ·  ')}
              </Txt>
            ) : null}
            {demo ? (
              <View style={styles.status}>
                <SewnButton size={20} fill={c.accent} edge={c.raisedEdge} stitch={c.stitch} />
                <Txt variant="bodyStrong">Commissions open · 3 slots</Txt>
              </View>
            ) : null}
          </Texture>

          {/* 2 · What you can do */}
          <View style={styles.zone}>
            <View style={styles.row}>
              <Button label="Edit profile" variant="secondary" small style={styles.flex} onPress={() => router.push('/profile/edit')} />
              <Button label="+ Share" variant="secondary" small accessibilityLabel="Share something" style={styles.flex} onPress={() => router.push('/create')} />
              <Button label="More" variant="secondary" small accessibilityLabel="More: your shop and fit models" onPress={() => setMore(true)} />
            </View>
            {/* Socials are the least important thing here: one quiet link, all of them in a sheet. */}
            {socials.length ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Socials: ${socials.map(([k]) => k).join(', ')}`} onPress={() => setLinks(true)} hitSlop={8}>
                <Txt variant="caption" color="inkMuted">
                  {`Socials · ${socials.length} ›`}
                </Txt>
              </Pressable>
            ) : null}
          </View>

          <Stitch color={c.border} />

          {/* 3 · Your work */}
          <View style={styles.zone}>
            <View style={styles.tabs}>
              {tabs.map((t) => {
                const on = t === tab;
                const [name, count] = t.split(' · ');
                return (
                  <Pressable key={t} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{ selected: on }} onPress={() => openTab(t)} style={styles.tab}>
                    <Txt variant="bodyStrong" color={on ? 'ink' : 'inkMuted'} numberOfLines={1}>
                      {name}
                    </Txt>
                    <Txt variant="caption" color="inkMuted">
                      {count ?? ' '}
                    </Txt>
                    <View style={styles.underline}>{on ? <Scribble color={c.accent} /> : null}</View>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.moreTabs}>
              {moreTabs.map((t) => (
                <TextLink key={t} label={t} underline={false} tone="inkMuted" onPress={() => openTab(t)} />
              ))}
            </View>
            {!demo && tab === 'Collection' ? (
              <MyCollection made={last} />
            ) : work.length ? (
              <View style={styles.grid}>
                {work.map((w, i) => (
                  <Pressable
                    key={i}
                    disabled={!w.open}
                    accessibilityRole={w.open ? 'button' : undefined}
                    accessibilityLabel={w.open ? `${w.label}. Open the project` : undefined}
                    onPress={w.open}
                    style={[styles.cell, { transform: [{ rotate: TILT[i % TILT.length] }] }]}>
                    <Thumb label={w.label} image={w.image} height={120} />
                    {w.open && w.image ? (
                      <Txt variant="caption" numberOfLines={1}>
                        {w.label}
                      </Txt>
                    ) : null}
                    {/* Used sparingly: only the first swatch is pinned. */}
                    {i === 0 ? <SewingPin size={78} angle={183} style={styles.pin} /> : null}
                  </Pressable>
                ))}
              </View>
            ) : tab.startsWith('Projects') ? (
              <View style={styles.empty}>
                <Txt variant="caption" color="inkMuted">
                  No projects yet.
                </Txt>
                <Button label="+ Start a project" variant="secondary" small onPress={() => router.push('/create/start-project')} />
              </View>
            ) : tab === 'Work' ? (
              // The empty state carries its own button, so it never points somewhere else on the screen.
              <View style={styles.empty}>
                <Txt variant="caption" color="inkMuted">
                  Nothing shared yet.
                </Txt>
                <Button label="+ Share your first piece" variant="secondary" small onPress={() => router.push('/create')} />
              </View>
            ) : (
              <Txt variant="caption" color="inkMuted">
                {`Nothing in ${tab} yet.`}
              </Txt>
            )}
          </View>

          {nudge ? (
            <View>
              <Banner title="Add the tools you use, so makers can find you to collaborate." action="Add tools" onPress={() => router.push('/profile/edit')} />
              <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" hitSlop={12} onPress={dismissNudge} style={styles.dismiss}>
                <Txt variant="caption" color="inkMuted">
                  ✕
                </Txt>
              </Pressable>
            </View>
          ) : null}

          <Sheet visible={more} onClose={() => setMore(false)} title="More">
            <ListRow label="Your shop" onPress={() => go('/profile/shop')} />
            <ListRow label="Fit models" onPress={() => go('/fit-models')} />
          </Sheet>
          <Sheet visible={links} onClose={() => setLinks(false)} title="Socials">
            {socials.map(([kind, value]) => (
              <ListRow key={kind} label={`${kind} ↗`} onPress={() => Linking.openURL(socialUrl(kind, value))} />
            ))}
          </Sheet>
        </>
      )}
    </AppScreen>
  );
}

/** A project's picture on your profile: its finished photo, else the first photo on a piece. */
const projectPhoto = (p: MyProject) => {
  const uri = p.finished?.photos[0] ?? p.pieces.find((x) => x.photos?.length)?.photos?.[0];
  return uri ? { uri } : undefined;
};
const openProject = (p: MyProject) =>
  router.push({ pathname: '/projects/look-board', params: { fresh: '1', project: p.id, name: p.name, model: p.who ?? '', pieces: p.pieces.map((x) => x.name).join('|') } });

/**
 * Your Collection, on four shelves. Made and Bought fill in from what you do in the app; Want to
 * learn and Love are what you saved from posts, and only you see them.
 */
function MyCollection({ made }: { made: ReturnType<typeof getLastPost> }) {
  const { saves } = useSaves();
  const bought = useBought()
    .map((id) => deals[id])
    .filter(Boolean);
  const shelf = (place: 'love' | 'learn') => saves.filter((s) => s.place === place).map((s) => s.postId);
  return (
    <View style={styles.shelves}>
      <View style={styles.shelf}>
        <FieldLabel>Made</FieldLabel>
        {made ? (
          <View style={styles.grid}>
            <View style={styles.cell}>
              <Thumb label={made.title} image={made.photo ? { uri: made.photo } : undefined} height={120} />
            </View>
          </View>
        ) : (
          <Txt variant="caption" color="inkMuted">
            What you share shows here.
          </Txt>
        )}
      </View>
      <View style={styles.shelf}>
        <FieldLabel>Bought</FieldLabel>
        {bought.length ? (
          <View style={styles.grid}>
            {bought.map((d) => (
              <View key={d.id} style={styles.cell}>
                <Thumb label={d.title} image={d.image} height={120} />
                <Txt variant="caption">{d.title}</Txt>
              </View>
            ))}
          </View>
        ) : (
          <Txt variant="caption" color="inkMuted">
            What you buy in the Market and commissions you receive show here.
          </Txt>
        )}
      </View>
      <View style={styles.shelf}>
        <FieldLabel>{`Learn · only you see this`}</FieldLabel>
        <SavedPosts postIds={shelf('learn')} empty="Tap Save on a post and choose Learn." from={{ place: 'learn', name: 'Learn' }} />
      </View>
      <View style={styles.shelf}>
        <FieldLabel>{`Love · only you see this`}</FieldLabel>
        <SavedPosts postIds={shelf('love')} empty="Tap Save on a post and choose Love." from={{ place: 'love', name: 'Love' }} />
      </View>
    </View>
  );
}

/** Pinned swatches sit a little off-straight, like photos on a workroom wall. */
const TILT = ['-1.2deg', '0.8deg', '-0.4deg', '1.1deg', '-0.9deg', '0.5deg'];

/** A row of stitches between zones. */
function Stitch({ color }: { color: string }) {
  // Drawn as an SVG line: dashed borders on one side only don't render reliably on iPhone.
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={styles.stitch}>
      <Svg width="100%" height={2}>
        <Line x1="0" y1="1" x2="100%" y2="1" stroke={color} strokeWidth={1.5} strokeDasharray="6 5" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** The selected tab's underline: a quick, slightly wobbly pencil stroke. */
function Scribble({ color }: { color: string }) {
  return (
    <Svg width="100%" height={8} viewBox="0 0 100 8" preserveAspectRatio="none">
      <Path d="M2 5.2 C 18 2.6, 34 6.4, 52 4.1 S 84 2.8, 98 4.9" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  shelves: { gap: space[24] },
  shelf: { gap: space[8] },
  flex: { flex: 1 },
  swatch: { padding: space[16], gap: space[12] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  status: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  zone: { gap: space[16] },
  empty: { gap: space[12], alignItems: 'flex-start' },
  row: { flexDirection: 'row', gap: space[8] },
  dismiss: { position: 'absolute', top: -8, right: -6, padding: 4 },
  stitch: { marginHorizontal: space[8] },
  tabs: { flexDirection: 'row', justifyContent: 'space-between', gap: space[12] },
  tab: { alignItems: 'stretch', paddingTop: space[4] },
  moreTabs: { flexDirection: 'row', gap: space[16], marginTop: -space[8] },
  underline: { height: 8, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[12], paddingTop: space[8] },
  cell: { width: '30%', borderRadius: radius.medium },
  // A sewing pin across the left edge, near the top: head off the photo (in the margin, so it
  // never covers the next swatch), shaft running in, as pins go into fabric.
  pin: { position: 'absolute', top: 6, left: -12, zIndex: 2 },
});
