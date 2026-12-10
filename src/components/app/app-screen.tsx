import { router, type Href } from 'expo-router';
import type { ComponentRef, ReactNode } from 'react';
import { useRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/ds/brand';
import { BellIcon, EnvelopeIcon, GearIcon, SearchIcon } from '@/components/ds/icons';
import { TabBar, TopBar, type AppTab } from '@/components/ds/navigation';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, screenMargin, space } from '@/constants/tokens';

/** Where each bottom tab goes. */
export const TAB_HOME: Record<AppTab, Href> = {
  discover: '/discover',
  projects: '/projects',
  profile: '/profile',
};

/** Phone-width column, centred on tablets and in the browser. */
export const MAX_WIDTH = 480;

type Props = {
  /** The screen's name: shown in the top bar, and the accessible name of the header. */
  title: string;
  /** Which tab is lit. Omit for screens that sit outside the tabs (Inbox, Notifications). */
  tab?: AppTab;
  /** Tab home screens show the wordmark header instead of Back. */
  home?: boolean;
  /** Hide Back (a flow's first screen opened from a tab home shows it; a tab home doesn't). */
  back?: boolean;
  onBack?: () => void;
  /** Right side of the top bar: "Inbox · 2", "Alerts · 2", a ⋯ menu… */
  right?: ReactNode;
  /** Replaces the top bar title, e.g. an avatar and name. */
  titleNode?: ReactNode;
  /** `titleNode` takes the whole bar beside Back, e.g. the search field while typing (D3t). */
  wideTitle?: boolean;
  /** Something that stays put above the tab bar: a button bar, a message composer. */
  footer?: ReactNode;
  /** Behind everything: a texture or pattern. */
  background?: ReactNode;
  /** Turn off the scroll view for screens that scroll themselves (lists, chats). */
  scroll?: boolean;
  /** Extra space between blocks. Default 16. */
  gap?: number;
  /** A chat: scroll to the newest thing at the bottom whenever something is added. */
  stickToEnd?: boolean;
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
  wideTitle,
  footer,
  background,
  scroll = true,
  gap = space[16],
  stickToEnd,
  children,
}: Props) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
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
            <TopBar title={title} titleNode={titleNode} wide={wideTitle} onBack={back ? goBack : undefined} right={right} />
          )}
        </View>
      </View>
      {/* iPhone: a footer (a message box, a button bar) rides up with the keyboard so you can see
          what you type; the column above it shrinks to fit. */}
      <KeyboardAvoidingView style={styles.fill} behavior={footer && Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            ref={scroller}
            onContentSizeChange={stickToEnd ? () => scroller.current?.scrollToEnd({ animated: true }) : undefined}
            style={styles.fill}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            // iPhone: when the keyboard opens, scroll so the field you're typing in stays above it.
            // With a footer the whole area already sits above the keyboard.
            automaticallyAdjustKeyboardInsets={!footer}>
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
      </KeyboardAvoidingView>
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
      <View style={styles.homeLeft}>
        <Wordmark width={98} />
      </View>
      <Txt variant="bodyStrong" accessibilityRole="header" style={styles.homeTitle}>
        {title}
      </Txt>
      <View style={styles.homeRight}>{right}</View>
    </View>
  );
}

/**
 * The right side of a tab home's top bar (v3): Search, Alerts and Inbox as icons, with the
 * unread count on the envelope. Pass `account` on Profile to show the Account link first.
 */
export function HeaderIcons({
  search = true,
  searchHref = '/discover/search',
  account,
  unread = 2,
}: {
  search?: boolean;
  /** Where Search opens: the Market opens it on Buy or swap. */
  searchHref?: Href;
  account?: boolean;
  unread?: number;
}) {
  const { c } = useTheme();
  return (
    <>
      {search ? (
        <IconLink label="Search" href={searchHref}>
          <SearchIcon color={c.ink} />
        </IconLink>
      ) : null}
      <IconLink label="Alerts" href="/notifications">
        <BellIcon color={c.ink} />
      </IconLink>
      <IconLink label={unread ? `Inbox, ${unread} unread` : 'Inbox'} href="/inbox">
        <View style={styles.inbox}>
          <EnvelopeIcon color={c.ink} />
          {unread ? (
            <View style={[styles.badge, { backgroundColor: c.accent }]}>
              <Txt style={[styles.badgeText, { color: c.onAccent }]}>{unread}</Txt>
            </View>
          ) : null}
        </View>
      </IconLink>
      {account ? (
        <IconLink label="Account and settings" href="/account">
          <GearIcon color={c.ink} />
        </IconLink>
      ) : null}
    </>
  );
}

function IconLink({ label, href, children }: { label: string; href: Href; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={() => router.push(href)} hitSlop={8}>
      {children}
    </Pressable>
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
    paddingVertical: space[16],
    minHeight: 70,
  },
  homeLeft: { width: 128 },
  homeTitle: { flex: 1, textAlign: 'center' },
  homeRight: { width: 128, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 14 },
  inbox: { width: 30, height: 26, paddingTop: 1 },
  badge: {
    position: 'absolute',
    left: 16,
    top: -2,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: font.textBold, fontSize: 11, lineHeight: 14 },
});
