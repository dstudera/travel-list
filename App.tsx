import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { ComponentProps, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type Category = 'Food' | 'Nature' | 'City' | 'Culture';
type IconName = ComponentProps<typeof Ionicons>['name'];
type Place = { id: string; title: string; note: string; category: Category; createdAt: number };
type Screen = 'list' | 'form' | 'explore';

const STORAGE_KEY = 'places.v1';
const CATEGORIES: Category[] = ['Food', 'Nature', 'City', 'Culture'];
const ICON: Record<Category, IconName> = { Food: 'restaurant', Nature: 'leaf', City: 'business', Culture: 'color-palette' };
const ICON_COLOR: Record<Category, string> = { Food: '#C2410C', Nature: '#15803D', City: '#1D4ED8', Culture: '#BE185D' };
const TINT: Record<Category, string> = { Food: '#FFE8D6', Nature: '#DDF3E4', City: '#E3E9FF', Culture: '#F8E1EE' };

export default function App() {
  const [screen, setScreen] = useState<Screen>('list');
  const [places, setPlaces] = useState<Place[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [newestFirst, setNewestFirst] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setPlaces(raw ? JSON.parse(raw) : []))
      .finally(() => setLoaded(true));
  }, []);

  const persist = (next: Place[]) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));

  const addPlace = (place: Place) => {
    const next = [place, ...places];
    setPlaces(next);
    // persist(next);
    setScreen('list');
  };

  const deletePlace = (id: string) => {
    const next = places.filter((p) => p.id !== id);
    setPlaces(next);
    persist(next);
  };

  const sorted = useMemo(
    () => [...places].sort((a, b) => (newestFirst ? b.createdAt - a.createdAt : a.createdAt - b.createdAt)),
    [places, newestFirst],
  );

  if (screen === 'form') {
    return (
      <View style={s.root}>
        <StatusBar style="dark" />
        <PlaceForm onSave={addPlace} onCancel={() => setScreen('list')} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      {screen === 'explore' ? (
        <Explore />
      ) : (
        <View style={s.flex}>
          <View style={s.header}>
            <View>
              <Text style={s.h1} accessibilityRole="header">Travel List</Text>
              <Text style={s.subtitle}>
                {places.length === 0 ? 'Places you want to visit' : `${places.length} ${places.length === 1 ? 'place' : 'places'} to go`}
              </Text>
            </View>
            {/* Intentionally an icon-only button without accessibilityLabel:
                in the workshop we look at what agents (and screen readers) see here. */}
            <Pressable style={s.iconBtn} onPress={() => setNewestFirst((v) => !v)}>
              <Ionicons name="swap-vertical" size={20} color="#1D1D1F" />
            </Pressable>
          </View>

          {loaded && sorted.length === 0 ? (
            <View style={s.emptyWrap}>
              <Ionicons name="map-outline" size={56} color="#8E8E93" />
              <Text style={s.emptyTitle}>No places yet</Text>
              <Text style={s.emptyText} testID="empty-state">
                Add the first spot you want to visit.
              </Text>
            </View>
          ) : (
            <FlatList
              testID="place-list"
              data={sorted}
              keyExtractor={(p) => p.id}
              contentContainerStyle={s.listPad}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              renderItem={({ item }) => (
                <View style={s.card} testID={`place-${item.title}`}>
                  <View style={[s.badge, { backgroundColor: TINT[item.category] }]}>
                    <Ionicons name={ICON[item.category]} size={22} color={ICON_COLOR[item.category]} />
                  </View>
                  <View style={s.flex}>
                    <Text style={s.rowTitle}>{item.title}</Text>
                    <Text style={s.rowMeta} numberOfLines={1}>
                      {item.category}
                      {item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>
                  <Pressable
                    testID={`delete-${item.title}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.title}`}
                    onPress={() => deletePlace(item.id)}
                    hitSlop={8}
                    style={s.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={20} color="#D70015" />
                  </Pressable>
                </View>
              )}
            />
          )}

          <Pressable
            testID="add-entry"
            accessibilityRole="button"
            accessibilityLabel="Add place"
            style={({ pressed }) => [s.primary, pressed && s.pressed]}
            onPress={() => setScreen('form')}
          >
            <Ionicons name="add" size={22} color="#fff" />
            <Text style={s.primaryText}>Add place</Text>
          </Pressable>
        </View>
      )}

      <View style={s.tabs}>
        <Tab label="Places" icon="bookmark" testID="tab-places" active={screen === 'list'} onPress={() => setScreen('list')} />
        <Tab label="Explore" icon="compass" testID="tab-explore" active={screen === 'explore'} onPress={() => setScreen('explore')} />
      </View>
    </View>
  );
}

function Tab(props: { label: string; icon: 'bookmark' | 'compass'; testID: string; active: boolean; onPress: () => void }) {
  const color = props.active ? '#0071E3' : '#8E8E93';
  return (
    <Pressable
      testID={props.testID}
      accessibilityRole="tab"
      accessibilityLabel={props.label}
      accessibilityState={{ selected: props.active }}
      onPress={props.onPress}
      style={s.tab}
    >
      <Ionicons name={props.active ? props.icon : (`${props.icon}-outline` as const)} size={22} color={color} />
      <Text style={[s.tabText, { color }]}>{props.label}</Text>
    </Pressable>
  );
}

function PlaceForm({ onSave, onCancel }: { onSave: (p: Place) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<Category>('City');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }
    onSave({ id: `${Date.now()}`, title: title.trim(), note: note.trim(), category, createdAt: Date.now() });
  };

  return (
    <View style={s.flex}>
      <View style={s.formBar}>
        <Pressable testID="cancel" accessibilityRole="button" onPress={onCancel} hitSlop={8}>
          <Text style={s.link}>Cancel</Text>
        </Pressable>
        <Text style={s.formTitle} accessibilityRole="header">New place</Text>
        <View style={{ width: 52 }} />
      </View>

      <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled">
        <Text style={s.label}>Title</Text>
        <View style={[s.field, error && s.fieldError]}>
          <TextInput
            testID="title-input"
            accessibilityLabel="Title"
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              setError(null);
            }}
            placeholder="e.g. Donau Walk"
            placeholderTextColor="#AEAEB2"
            style={s.input}
          />
        </View>
        {error && (
          <Text testID="title-error" style={s.error}>
            {error}
          </Text>
        )}

        <Text style={s.label}>Note</Text>
        <View style={s.field}>
          <TextInput
            testID="note-input"
            accessibilityLabel="Note"
            value={note}
            onChangeText={setNote}
            placeholder="Optional"
            placeholderTextColor="#AEAEB2"
            style={s.input}
          />
        </View>

        <Text style={s.label}>Category</Text>
        <View style={s.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              testID={`category-${c}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: c === category }}
              onPress={() => setCategory(c)}
              style={[s.chip, c === category && s.chipActive]}
            >
              <Ionicons name={ICON[c]} size={16} color={c === category ? '#fff' : ICON_COLOR[c]} />
              <Text style={[s.chipText, c === category && s.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <Pressable
        testID="save-entry"
        accessibilityRole="button"
        accessibilityLabel="Save place"
        style={({ pressed }) => [s.primary, pressed && s.pressed]}
        onPress={save}
      >
        <Text style={s.primaryText}>Save</Text>
      </Pressable>
    </View>
  );
}

// ---------- Performance demo ----------
const EXPLORE_ITEMS = Array.from({ length: 400 }, (_, i) => ({
  id: `${i}`,
  title: `Spot ${i + 1}`,
  category: CATEGORIES[i % 4],
  rating: ((i * 37) % 50) / 10,
}));

function slowScore(seed: number) {
  // Deliberately wasteful per-row work so the difference between the two lists is visible.
  let x = seed;
  for (let i = 0; i < 4000; i++) x = (x * 9301 + 49297) % 233280;
  return x % 100;
}

function ExploreRow({ item }: { item: (typeof EXPLORE_ITEMS)[number] }) {
  const score = slowScore(Number(item.id));
  return (
    <View style={s.exRow}>
      <View style={[s.badge, { backgroundColor: TINT[item.category] }]}>
        <Ionicons name={ICON[item.category]} size={22} color={ICON_COLOR[item.category]} />
      </View>
      <View style={s.flex}>
        <Text style={s.rowTitle}>{item.title}</Text>
        <Text style={s.rowMeta}>
          {item.category} · ★ {item.rating.toFixed(1)}
        </Text>
        <View style={s.dots}>
          {Array.from({ length: 8 }, (_, i) => (
            <View key={i} style={[s.dot, i < score / 13 && s.dotOn]} />
          ))}
        </View>
      </View>
    </View>
  );
}

function Explore() {
  const [mode, setMode] = useState<'scrollview' | 'flatlist'>('scrollview');
  return (
    <View style={s.flex}>
      <View style={s.header}>
        <View>
          <Text style={s.h1} accessibilityRole="header">Explore</Text>
          <Text style={s.subtitle}>400 spots · same data, two lists</Text>
        </View>
      </View>
      <View style={s.segment}>
        {(['scrollview', 'flatlist'] as const).map((m) => (
          <Pressable
            key={m}
            testID={`mode-${m}`}
            accessibilityRole="button"
            onPress={() => setMode(m)}
            style={[s.segBtn, mode === m && s.segActive]}
          >
            <Text style={[s.segText, mode === m && s.segTextActive]}>{m === 'scrollview' ? 'Simple list' : 'Optimized list'}</Text>
          </Pressable>
        ))}
      </View>
      {mode === 'scrollview' ? (
        <ScrollView testID="explore-list" contentContainerStyle={s.exPad}>
          {EXPLORE_ITEMS.map((item) => (
            <ExploreRow key={item.id} item={item} />
          ))}
        </ScrollView>
      ) : (
        <FlatList
          testID="explore-list"
          contentContainerStyle={s.exPad}
          data={EXPLORE_ITEMS}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <ExploreRow item={item} />}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F2F7', paddingTop: 52 },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  h1: { fontSize: 34, fontWeight: '800', color: '#1D1D1F', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: '#6E6E73', marginTop: 2 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 60 },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: '#1D1D1F', marginTop: 12 },
  emptyText: { fontSize: 16, color: '#6E6E73', marginTop: 6, textAlign: 'center' },

  listPad: { paddingHorizontal: 16, paddingBottom: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 16, padding: 14 },
  badge: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 17, fontWeight: '600', color: '#1D1D1F' },
  rowMeta: { fontSize: 14, color: '#6E6E73', marginTop: 2 },
  deleteBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1F2' },

  primary: {
    flexDirection: 'row',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 12,
    marginTop: 4,
    backgroundColor: '#0071E3',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },

  tabs: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#D1D1D6', paddingBottom: 10 },
  tab: { flex: 1, paddingTop: 8, alignItems: 'center', gap: 2 },
  tabText: { fontSize: 11, fontWeight: '600' },

  formBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  formTitle: { fontSize: 17, fontWeight: '700', color: '#1D1D1F' },
  link: { fontSize: 17, color: '#0071E3' },
  form: { paddingHorizontal: 20, paddingBottom: 40 },
  label: { marginTop: 22, marginBottom: 8, fontSize: 13, fontWeight: '600', color: '#6E6E73', textTransform: 'uppercase', letterSpacing: 0.5 },
  field: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  fieldError: { borderColor: '#D70015' },
  input: { paddingHorizontal: 14, paddingVertical: 14, fontSize: 17, color: '#1D1D1F' },
  error: { marginTop: 6, color: '#D70015', fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#1D1D1F' },
  chipText: { fontSize: 15, color: '#1D1D1F' },
  chipTextActive: { color: '#fff', fontWeight: '600' },

  segment: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, backgroundColor: '#E3E3E8', borderRadius: 10, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  segActive: { backgroundColor: '#fff' },
  segText: { fontSize: 14, color: '#6E6E73' },
  segTextActive: { color: '#1D1D1F', fontWeight: '600' },
  exPad: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  exRow: { flexDirection: 'row', gap: 14, backgroundColor: '#fff', borderRadius: 14, padding: 12 },
  dots: { flexDirection: 'row', gap: 3, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5E5EA' },
  dotOn: { backgroundColor: '#34C759' },
});
