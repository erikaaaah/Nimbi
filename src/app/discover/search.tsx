import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/app/app-screen';
import { CheckRow, ChipChoice, FieldLabel, FilterChip, TextLink, toggle } from '@/components/app/blocks';
import { Sheet } from '@/components/app/sheet';
import { Button, Chip } from '@/components/ds/controls';
import { Txt, useTheme } from '@/components/ds/theme';
import { borderWidth, font, radius, space, type } from '@/constants/tokens';
import { CONDITIONS, CRAFTS, LEVELS, PRICES, SHOP_CATEGORIES, THEMES } from '@/data/hallola';

const SCOPES = ['Makers', 'Buy or swap', 'Inspiration', 'Tutorials'];
const RECENT = ['foam', 'heat gun', 'wig cap', 'velvet'];
const WHO = ['Open for commissions', 'Takes big projects'];
const WHERE = ['Near me', 'Ships', 'Swap', 'Free'];

type Picker = 'Theme' | 'Craft' | 'Skill level' | 'Needed by' | 'Item type';
const PICKERS: Record<Exclude<Picker, 'Needed by' | 'Item type'>, string[]> = { Theme: THEMES, Craft: CRAFTS, 'Skill level': LEVELS };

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
  const [scope, setScope] = useState<string[]>([]);
  const [who, setWho] = useState<string[]>([]);
  const [where, setWhere] = useState<string[]>([]);
  const [price, setPrice] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<Picker, string[]>>({ Theme: [], Craft: [], 'Skill level': [], 'Needed by': [], 'Item type': [] });
  const [open, setOpen] = useState<Picker | null>(null);
  // Buy or swap: what kind of thing, and how used.
  const [cats, setCats] = useState<string[]>([]);
  const [cond, setCond] = useState<string[]>([]);
  const shopping = scope.includes('Buy or swap');
  const shopOnly = shopping && scope.length === 1;
  // Item types follow the chosen categories; with none chosen, every category is listed.
  const typeGroups = SHOP_CATEGORIES.filter((k) => !cats.length || cats.includes(k.name));
  const [draft, setDraft] = useState<string[]>([]);

  const go = (term = q) => router.push({ pathname: '/discover/results', params: { q: term.trim() || 'foam' } });
  const clearAll = () => {
    setScope([]);
    setWho([]);
    setWhere([]);
    setPrice(null);
    setCats([]);
    setCond([]);
    setPicked({ Theme: [], Craft: [], 'Skill level': [], 'Needed by': [], 'Item type': [] });
  };
  const openPicker = (p: Picker) => {
    setDraft(picked[p]);
    setOpen(p);
  };
  const suggestions = suggest(q);

  return (
    <AppScreen
      title="Search"
      tab="discover"
      footer={
        suggestions.length ? undefined : (
          <View style={styles.footer}>
            <TextLink label="Clear all" underline={false} onPress={clearAll} />
            <Button label="Show results" onPress={() => go()} style={styles.flex} block />
          </View>
        )
      }>
      <FieldLabel>Search</FieldLabel>
      <TextInput
        accessibilityLabel="Search"
        placeholder="Search makers, materials, costumes…"
        placeholderTextColor={c.inkMuted}
        value={q}
        onChangeText={setQ}
        onSubmitEditing={() => go()}
        returnKeyType="search"
        autoCapitalize="none"
        style={[type.body, styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.border }]}
      />

      {suggestions.length ? (
        <View>
          {suggestions.map((s) => (
            <Pressable
              key={s.label}
              accessibilityRole="button"
              onPress={() => go(s.label)}
              style={[styles.suggestion, { borderBottomColor: c.border }]}>
              <Txt>{`⌕ ${s.label}`}</Txt>
              <Txt variant="caption" color="inkMuted">
                {s.hint}
              </Txt>
            </Pressable>
          ))}
        </View>
      ) : (
        <>
          <ChipChoice options={SCOPES} value={scope} multi onChange={(o) => setScope(toggle(scope, o))} />

          {shopping ? (
            <>
              <FieldLabel>Shop for</FieldLabel>
              <Group title="Category">
                {SHOP_CATEGORIES.map((k) => (
                  <Chip
                    key={k.name}
                    label={k.name}
                    selected={cats.includes(k.name)}
                    onPress={() => {
                      const next = toggle(cats, k.name);
                      setCats(next);
                      // Drop item types that no longer belong to a chosen category.
                      const allowed = SHOP_CATEGORIES.filter((g) => !next.length || next.includes(g.name)).flatMap((g) => g.types);
                      setPicked((p) => ({ ...p, 'Item type': p['Item type'].filter((t) => allowed.includes(t)) }));
                    }}
                  />
                ))}
              </Group>
              <Group title="Item type">
                <FilterChip
                  label="Item type"
                  count={picked['Item type'].length}
                  onPress={() => openPicker('Item type')}
                />
              </Group>
              <Group title="Condition">
                {CONDITIONS.map((k) => (
                  <Chip key={k} label={k} selected={cond.includes(k)} onPress={() => setCond(toggle(cond, k))} />
                ))}
              </Group>
            </>
          ) : null}

          <FieldLabel>Filters</FieldLabel>
          <Group title="What">
            <FilterChip label="Theme" count={picked.Theme.length} onPress={() => openPicker('Theme')} />
            <FilterChip label="Craft" count={picked.Craft.length} onPress={() => openPicker('Craft')} />
          </Group>
          <Group title="Who">
            <FilterChip label="Skill level" count={picked['Skill level'].length} onPress={() => openPicker('Skill level')} />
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
              {price ?? '$0 – $1,000+ · any price'}
            </Txt>
          </View>
          <ChipChoice options={PRICES} value={price} onChange={(o) => setPrice(price === o ? null : o)} />

          <FieldLabel>Recent</FieldLabel>
          <ChipChoice options={RECENT} value={null} onChange={(o) => go(o)} />
        </>
      )}

      <Sheet
        visible={!!open}
        onClose={() => setOpen(null)}
        title={open === 'Needed by' ? 'Needed by' : open ?? undefined}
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
        ) : open ? (
          PICKERS[open].map((o) => (
            <CheckRow key={o} label={o} checked={draft.includes(o)} onPress={() => setDraft(toggle(draft, o))} />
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
  input: { minHeight: 48, borderWidth: borderWidth.default, borderRadius: radius.medium, paddingHorizontal: space[12] },
  suggestion: { paddingVertical: space[12], borderBottomWidth: borderWidth.default, gap: 2 },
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
