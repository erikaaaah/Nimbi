import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { type TabIconName } from '@/components/ds/artwork';
import { Wordmark } from '@/components/ds/brand';
import { TabBar, TopBar } from '@/components/ds/navigation';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, screenMargin, space } from '@/constants/tokens';

/** Where each bottom tab goes. */
export const TAB_HOME: Record<TabIconName, Href> = {
  discover: '/discover',
  market: '/market',
  post: '/create',
  projects: '/projects',
  profile: '/profile',
};

/** Phone-width column, centred on tablets and in the browser. */
export const MAX_WIDTH = 480;

type Props = {
  /** The screen's name: shown in the top bar, and the accessible name of the header. */
  title: string;
  /** Which tab is lit. Omit for screens that sit outside the tabs (Inbox, Notifications). */
  tab?: TabIconName;
  /** Tab home screens show the wordmark header instead of Back. */
  home?: boolean;
  /** Hide Back (a flow's first screen opened from a tab home shows it; a tab home doesn't). */
  back?: boolean;
  onBack?: () => void;
  /** Right side of the top bar: "Inbox · 2", "Alerts · 2", a ⋯ menu… */
  right?: ReactNode;
  /** Replaces the top bar title, e.g. an avatar and name. */
  titleNode?: ReactNode;
  /** Something that stays put above the tab bar: a button bar, a message composer. */
  footer?: ReactNode;
  /** Behind everything: a texture or pattern. */
  background?: ReactNode;
  /** Turn off the scroll view for screens that scroll themselves (lists, chats). */
  scroll?: boolean;
  /** Extra space between blocks. Default 16. */
  gap?: number;
  children: ReactNode;
};

/**
 * Every screen in the app: the top bar (or the wordmark header on tab homes), a scrolling
 * column with the 20 px screen margin, an optional footer, and the tab bar with the right tab lit.
 */
export function AppScreen({
  title,
  tab,
  home,
  back = true,
  onBack,
  right,
  titleNode,
  footer,
  background,
  scroll = true,
  gap = space[16],
  children,
}: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace(tab ? TAB_HOME[tab] : '/discover')));

  const body = <View style={[styles.column, { gap }]}>{children}</View>;

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: c.background }]} edges={['top', 'left', 'right']}>
      {background}
      <View style={[styles.barWrap, { backgroundColor: c.background, borderBottomColor: c.border }]}>
        <View style={styles.bar}>
          {home ? (
            <HomeHeader title={title} right={right} />
          ) : (
            <TopBar title={title} titleNode={titleNode} onBack={back ? goBack : undefined} right={right} />
          )}
        </View>
      </View>
      {scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          {body}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.scroll]}>{body}</View>
      )}
      {footer ? (
        <View style={[styles.footer, { borderTopColor: c.border, backgroundColor: c.background }]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      ) : null}
      <View style={{ backgroundColor: c.surface }}>
        <View style={styles.bar}>
          <TabBar
            active={tab}
            onChange={(name) => router.navigate(TAB_HOME[name])}
            inset={insets.bottom}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/** Tab homes: wordmark on the left, the tab's name, and quick links on the right. */
function HomeHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.home}>
      <Wordmark width={96} />
      <Txt variant="bodyStrong" accessibilityRole="header" style={styles.homeTitle}>
        {title}
      </Txt>
      <View style={styles.homeRight}>{right}</View>
    </View>
  );
}

/** A small text link for top bars: "Search", "Inbox · 2", "Account". */
export function BarLink({ label, href, strong }: { label: string; href: Href; strong?: boolean }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(href)} hitSlop={10}>
      <Txt variant={strong ? 'bodyStrong' : 'caption'} color={strong ? 'ink' : 'inkMuted'}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  barWrap: { borderBottomWidth: borderWidth.default },
  bar: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  scroll: { flexGrow: 1, alignItems: 'center', paddingBottom: space[32] },
  column: { width: '100%', maxWidth: MAX_WIDTH, paddingHorizontal: screenMargin, paddingTop: space[16] },
  footer: { borderTopWidth: borderWidth.default, paddingVertical: space[12] },
  footerInner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: screenMargin },
  home: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenMargin,
    paddingVertical: space[8],
    minHeight: 64,
    gap: space[12],
  },
  homeTitle: { flex: 1, textAlign: 'center' },
  homeRight: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
});
