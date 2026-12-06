import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { CheckRow, ChipChoice, FieldLabel, FilterChip, TextLink, toggle } from '@/components/app/blocks';
import { FilterMenuChip } from '@/components/app/filter-menu';
import { ANY_PRICE, PriceRange, priceSummary, type PriceRangeValue } from '@/components/app/price-range';
import { Sheet } from '@/components/app/sheet';
import { Button, Chip } from '@/components/ds/controls';
import { SearchIcon } from '@/components/ds/icons';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space, type } from '@/constants/tokens';
import { CONDITIONS, CRAFTS, LEVELS, SHOP_CATEGORIES, THEMES } from '@/data/hallola';

const SCOPES = ['Makers', 'Buy or swap', 'Inspiration', 'Tutorials'];
const RECENT = ['foam', 'heat gun', 'wig cap', 'velvet'];
const WHO = ['Open for commissions', 'Takes big projects'];
const WHERE = ['Near me', 'Ships', 'Swap', 'Free'];

type Picker = 'Theme' | 'Craft' | 'Skill level' | 'Needed by' | 'Category' | 'Item type';
/** The calendar and the grouped item types open in a sheet; the rest open a menu at the chip (D3fa, D3fb). */
type SheetPicker = 'Needed by' | 'Item type';

/** Suggestions while typing (D3t). */
function suggest(q: string) {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return [
    { label: t, hint: 'Search everything' },
    { label: `${t} armor`, hint: 'Makers and tutorials' },
    { label: `EVA ${t} offcuts`, hint: 'Buy or swap · 3 nearby' },
    { label: `${t} clay`, hint: 'Buy or swap' },
  ];
}

/** D3 · Search, with typing suggestions (D3t) and filter pickers (D3fa–D3fd). */
export default function SearchScreen() {
  const { c } = useTheme();
  const [q, setQ] = useState('');
  const params = useLocalSearchParams<{ scope?: string }>();
  const [scope, setScope] = useState<string[]>(params.scope ? [params.scope] : []);
  const [who, setWho] = useState<string[]>([]);
  const [where, setWhere] = useState<string[]>([]);
  const [price, setPrice] = useState<PriceRangeValue>(ANY_PRICE);
  const [picked, setPicked] = useState<Record<Picker, string[]>>({ Theme: [], Craft: [], 'Skill level': [], 'Needed by': [], Category: [], 'Item type': [] });
  const [open, setOpen] = useState<SheetPicker | null>(null);
  // D3t: while you type, the field moves up into the top bar and the filters step aside.
  const [typing, setTyping] = useState(false);
  // Buy or swap: what kind of thing, and how used.
  const [cond, setCond] = useState<string[]>([]);
  const shopping = scope.includes('Buy or swap');
  const shopOnly = shopping && scope.length === 1;
  // Item types follow the chosen categories; with none chosen, every category is listed.
  const cats = picked.Category;
  const typeGroups = SHOP_CATEGORIES.filter((k) => cats.includes(k.name));
  const [draft, setDraft] = useState<string[]>([]);

  // Buy or swap searches the Market's listings with the chosen shop filters.
  const go = (term = q) =>
    router.push({
      pathname: '/discover/results',
      params: shopOnly
        ? { q: term.trim(), shop: '1', cats: picked.Category.join('|'), types: picked['Item type'].join('|'), cond: cond.join('|') }
        : scope.length === 1 && scope[0] === 'Tutorials'
          ? { q: term.trim(), tutorials: '1' }
          : { q: term.trim() || 'foam' },
    });
  const clearAll = () => {
    setScope([]);
    setWho([]);
    setWhere([]);
    setPrice(ANY_PRICE);
    setCond([]);
    setPicked({ Theme: [], Craft: [], 'Skill level': [], 'Needed by': [], Category: [], 'Item type': [] });
  };
  const openPicker = (p: SheetPicker) => {
    setDraft(picked[p]);
    setOpen(p);
  };
  const pick = (p: Picker) => (v: string[]) => setPicked({ ...picked, [p]: v });
  const setCategories = (v: string[]) => {
    const allowed = SHOP_CATEGORIES.filter((g) => v.includes(g.name)).flatMap((g) => g.types);
    setPicked({ ...picked, Category: v, 'Item type': picked['Item type'].filter((t) => allowed.includes(t)) });
  };
  const suggestions = suggest(q);
  const showTyping = typing || suggestions.length > 0;
  const field = (top: boolean) => (
    <View style={[styles.field, top && styles.fieldTop, { backgroundColor: c.surface, borderColor: top ? c.ink : c.border, borderWidth: top ? borderWidth.strong : borderWidth.default }]}>
      {top ? <SearchIcon color={c.ink} size={20} /> : null}
      <TextInput
        accessibilityLabel="Search"
        placeholder="Search makers, materials, costumes…"
        placeholderTextColor={c.inkMuted}
        value={q}
        onChangeText={setQ}
        onFocus={() => setTyping(true)}
        onSubmitEditing={() => go()}
        autoFocus={top}
        returnKeyType="search"
        autoCapitalize="none"
        style={[type.body, styles.input, { color: c.ink }]}
      />
    </View>
  );

  return (
    <AppScreen
      title="Search"
      tab="discover"
      titleNode={showTyping ? field(true) : undefined}
      wideTitle={showTyping}
      onBack={
        showTyping
          ? () => {
              setTyping(false);
              setQ('');
            }
          : undefined
      }
      footer={
        showTyping ? undefined : (
          <View style={styles.footer}>
            <TextLink label="Clear all" underline={false} onPress={clearAll} />
            <Button label="Show results" onPress={() => go()} style={styles.flex} block />
          </View>
        )
      }>
      {showTyping ? (
        suggestions.length ? (
          <View style={[styles.suggestions, { backgroundColor: c.surface, borderColor: c.border }]} accessibilityRole="list">
            {suggestions.map((s, i) => (
              <Pressable
                key={s.label}
                accessibilityRole="button"
                accessibilityLabel={`${s.label}, ${s.hint}`}
                onPress={() => go(s.label)}
                style={({ pressed }) => [
                  styles.suggestion,
                  i > 0 && { borderTopColor: c.border, borderTopWidth: borderWidth.default },
                  pressed && { backgroundColor: c.subtle },
                ]}>
                <SearchIcon color={c.inkMuted} size={18} />
                <Txt variant="bodyStrong" style={styles.flex}>
                  {s.label}
                </Txt>
                <Txt variant="caption" color="inkMuted">
                  {s.hint}
                </Txt>
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <FieldLabel>Recent</FieldLabel>
            <ChipChoice options={RECENT} value={null} onChange={(o) => go(o)} />
          </>
        )
      ) : (
        <>
          <FieldLabel>Search</FieldLabel>
          {field(false)}
          <ChipChoice options={SCOPES} value={scope} multi onChange={(o) => setScope(toggle(scope, o))} />

          {shopping ? (
            <>
              <FieldLabel>Shop for</FieldLabel>
              <View style={styles.wrap}>
                <FilterMenuChip label="Category" options={SHOP_CATEGORIES.map((k) => k.name)} value={cats} onChange={setCategories} />
                {cats.length ? (
                  <FilterChip label="Item type" count={picked['Item type'].length} onPress={() => openPicker('Item type')} />
                ) : null}
              </View>
              <TextLink label="Or browse the whole Market ›" underline={false} onPress={() => router.push('/market')} />
              <Group title="Condition">
                {CONDITIONS.map((k) => (
                  <Chip key={k} label={k} selected={cond.includes(k)} onPress={() => setCond(toggle(cond, k))} />
                ))}
              </Group>
            </>
          ) : null}

          <FieldLabel>Filters</FieldLabel>
          <Group title="What">
            <FilterMenuChip label="Theme" options={THEMES} value={picked.Theme} onChange={pick('Theme')} />
            <FilterMenuChip label="Craft" options={CRAFTS} value={picked.Craft} onChange={pick('Craft')} />
          </Group>
          <Group title="Who">
            <FilterMenuChip label="Skill level" options={LEVELS} value={picked['Skill level']} onChange={pick('Skill level')} />
            {(shopOnly ? [] : WHO).map((w) => (
              <Chip key={w} label={w} selected={who.includes(w)} onPress={() => setWho(toggle(who, w))} />
            ))}
          </Group>
          <Group title="When">
            <FilterChip label={picked['Needed by'][0] ? `Needed by ${picked['Needed by'][0]}` : 'Needed by'} onPress={() => openPicker('Needed by')} />
          </Group>
          <Group title="Where and how much">
            {WHERE.map((w) => (
              <Chip key={w} label={w} selected={where.includes(w)} onPress={() => setWhere(toggle(where, w))} />
            ))}
          </Group>
          <View style={styles.priceHead}>
            <Txt variant="caption" style={{ fontFamily: font.textSemiBold }}>
              Price
            </Txt>
            <Txt variant="caption" color="inkMuted">
              {priceSummary(price)}
            </Txt>
          </View>
          <PriceRange value={price} onChange={setPrice} />

          <FieldLabel>Recent</FieldLabel>
          <ChipChoice options={RECENT} value={null} onChange={(o) => go(o)} />
        </>
      )}

      <Sheet
        visible={!!open}
        onClose={() => setOpen(null)}
        title={open ?? undefined}
        footer={
          <>
            <TextLink label="Clear" underline={false} onPress={() => setDraft([])} />
            <View style={styles.flex} />
            <Button
              label="Done"
              onPress={() => {
                if (open) setPicked({ ...picked, [open]: draft });
                setOpen(null);
              }}
            />
          </>
        }>
        {open === 'Needed by' ? (
          <Calendar value={draft[0]} onPick={(d) => setDraft([d])} />
        ) : open === 'Item type' ? (
          typeGroups.map((g) => (
            <View key={g.name} style={styles.typeGroup}>
              <Txt variant="label" color="inkMuted">
                {g.name}
              </Txt>
              {g.types.map((o) => (
                <CheckRow key={o} label={o} checked={draft.includes(o)} onPress={() => setDraft(toggle(draft, o))} />
              ))}
            </View>
          ))
        ) : null}
      </Sheet>
    </AppScreen>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Txt color="inkMuted">{title}</Txt>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

/** D3fd · "Or pick a date": October, Sunday first. */
function Calendar({ value, onPick }: { value?: string; onPick: (d: string) => void }) {
  const { c } = useTheme();
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const lead = 3; // October 1 falls on a Wednesday in the Figma month.
  return (
    <View style={styles.cal}>
      <Txt variant="bodyStrong" style={styles.centerText}>
        Or pick a date · October
      </Txt>
      <View style={styles.week}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <Txt key={`${d}${i}`} variant="caption" color="inkMuted" style={styles.day}>
            {d}
          </Txt>
        ))}
        {Array.from({ length: lead }).map((_, i) => (
          <View key={`lead${i}`} style={styles.day} />
        ))}
        {days.map((d) => {
          const label = `Oct ${d}`;
          const on = value === label;
          return (
            <Pressable
              key={d}
              accessibilityRole="button"
              accessibilityLabel={`October ${d}`}
              aria-selected={on}
              onPress={() => onPick(label)}
              style={[styles.day, styles.dayBtn, on && { backgroundColor: c.ink }]}>
              <Txt variant="caption" style={{ color: on ? c.onInk : c.ink }}>
                {d}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // In the top bar (D3t) the field fills the space beside Back.
  fieldTop: { width: '100%', alignSelf: 'stretch' },
  field: { flexDirection: 'row', alignItems: 'center', gap: space[8], minHeight: 48, borderRadius: radius.medium, paddingHorizontal: space[12] },
  input: { flex: 1, minHeight: 46, outlineStyle: 'solid', outlineWidth: 0 },
  suggestions: { borderRadius: radius.large, borderWidth: borderWidth.default, paddingHorizontal: space[16] },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 60 },
  group: { gap: space[8] },
  typeGroup: { gap: space[4], marginBottom: space[16] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[8] },
  priceHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: space[16] },
  cal: { gap: space[8] },
  centerText: { textAlign: 'center' },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { width: `${100 / 7}%`, alignItems: 'center', justifyContent: 'center', minHeight: 40, textAlign: 'center' },
  dayBtn: { borderRadius: 20 },
});
