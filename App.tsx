import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Category = 'Food' | 'Nature' | 'City' | 'Culture';
type Place = { id: string; title: string; note: string; category: Category; createdAt: number };
type Screen = 'list' | 'form' | 'explore';

const STORAGE_KEY = 'places.v1';
const CATEGORIES: Category[] = ['Food', 'Nature', 'City', 'Culture'];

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
    setPlaces((prev) => [place, ...prev]);
    persist(places);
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

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      {screen === 'form' ? (
        <PlaceForm onSave={addPlace} onCancel={() => setScreen('list')} />
      ) : screen === 'explore' ? (
        <Explore />
      ) : (
        <View style={s.flex}>
          <View style={s.header}>
            <Text style={s.h1} accessibilityRole="header">My places</Text>
            {/* Intentionally unlabeled icon button: good for discussing what agents and screen readers see */}
            <Pressable style={s.iconBtn} onPress={() => setNewestFirst((v) => !v)}>
              <Text style={s.iconText}>⇅</Text>
            </Pressable>
          </View>
          {loaded && sorted.length === 0 ? (
            <Text style={s.empty} testID="empty-state">No places yet. Add the first one.</Text>
          ) : (
            <FlatList
              testID="place-list"
              data={sorted}
              keyExtractor={(p) => p.id}
              contentContainerStyle={s.listPad}
              renderItem={({ item }) => (
                <View style={s.row} testID={`place-${item.title}`}>
                  <View style={s.flex}>
                    <Text style={s.rowTitle}>{item.title}</Text>
                    <Text style={s.rowMeta}>
                      {item.category}
                      {item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>
                  <Pressable
                    testID={`delete-${item.title}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.title}`}
                    onPress={() => deletePlace(item.id)}
                    style={s.deleteBtn}
                  >
                    <Text style={s.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              )}
            />
          )}
          <Pressable
            testID="add-entry"
            accessibilityRole="button"
            accessibilityLabel="Add place"
            style={s.primary}
            onPress={() => setScreen('form')}
          >
            <Text style={s.primaryText}>Add place</Text>
          </Pressable>
        </View>
      )}
      {screen !== 'form' && (
        <View style={s.tabs}>
          <Tab label="Places" testID="tab-places" active={screen === 'list'} onPress={() => setScreen('list')} />
          <Tab label="Explore" testID="tab-explore" active={screen === 'explore'} onPress={() => setScreen('explore')} />
        </View>
      )}
    </View>
  );
}

function Tab(props: { label: string; testID: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      testID={props.testID}
      accessibilityRole="tab"
      accessibilityState={{ selected: props.active }}
      onPress={props.onPress}
      style={s.tab}
    >
      <Text style={[s.tabText, props.active && s.tabActive]}>{props.label}</Text>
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
    <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled">
      <Text style={s.h1} accessibilityRole="header">New place</Text>
      <Text style={s.label}>Title</Text>
      <TextInput
        testID="title-input"
        accessibilityLabel="Title"
        value={title}
        onChangeText={(t) => {
          setTitle(t);
          setError(null);
        }}
        placeholder="e.g. Donau Walk"
        style={s.input}
      />
      {error && (
        <Text testID="title-error" style={s.error}>
          {error}
        </Text>
      )}
      <Text style={s.label}>Note</Text>
      <TextInput testID="note-input" accessibilityLabel="Note" value={note} onChangeText={setNote} placeholder="Optional" style={s.input} />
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
            <Text style={[s.chipText, c === category && s.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable testID="save-entry" accessibilityRole="button" accessibilityLabel="Save place" style={s.primary} onPress={save}>
        <Text style={s.primaryText}>Save</Text>
      </Pressable>
      <Pressable testID="cancel" accessibilityRole="button" style={s.secondary} onPress={onCancel}>
        <Text style={s.secondaryText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

// ---------- Performance demo ----------
const EXPLORE_ITEMS = Array.from({ length: 400 }, (_, i) => ({
  id: `${i}`,
  title: `Place ${i + 1}`,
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
      <View style={[s.swatch, { backgroundColor: SWATCH[item.category] }]} />
      <View style={s.flex}>
        <Text style={s.rowTitle}>{item.title}</Text>
        <Text style={s.rowMeta}>
          {item.category} · ★ {item.rating.toFixed(1)} · score {score}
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
        <Text style={s.h1} accessibilityRole="header">Explore</Text>
      </View>
      <View style={s.segment}>
        {(['scrollview', 'flatlist'] as const).map((m) => (
          <Pressable key={m} testID={`mode-${m}`} accessibilityRole="button" onPress={() => setMode(m)} style={[s.segBtn, mode === m && s.segActive]}>
            <Text style={[s.segText, mode === m && s.segTextActive]}>{m === 'scrollview' ? 'Simple list' : 'Optimized list'}</Text>
          </Pressable>
        ))}
      </View>
      {mode === 'scrollview' ? (
        <ScrollView testID="explore-list">
          {EXPLORE_ITEMS.map((item) => (
            <ExploreRow key={item.id} item={item} />
          ))}
        </ScrollView>
      ) : (
        <FlatList testID="explore-list" data={EXPLORE_ITEMS} keyExtractor={(i) => i.id} renderItem={({ item }) => <ExploreRow item={item} />} />
      )}
    </View>
  );
}

const SWATCH: Record<Category, string> = { Food: '#F4B183', Nature: '#9BD3AE', City: '#A7B8F0', Culture: '#E8A6C8' };

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', paddingTop: 48 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  h1: { fontSize: 30, fontWeight: '700', color: '#111' },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F2F2F7', alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20 },
  empty: { paddingHorizontal: 20, paddingTop: 24, color: '#6E6E73', fontSize: 16 },
  listPad: { paddingHorizontal: 20, paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#D1D1D6' },
  rowTitle: { fontSize: 17, fontWeight: '600', color: '#111' },
  rowMeta: { fontSize: 14, color: '#6E6E73', marginTop: 2 },
  deleteBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  deleteText: { color: '#D70015', fontSize: 15 },
  primary: { margin: 20, backgroundColor: '#0071E3', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  secondary: { marginHorizontal: 20, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: '#0071E3', fontSize: 17 },
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#D1D1D6' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabText: { fontSize: 15, color: '#8E8E93' },
  tabActive: { color: '#0071E3', fontWeight: '600' },
  form: { paddingTop: 12, paddingBottom: 40 },
  label: { marginTop: 20, marginHorizontal: 20, fontSize: 13, color: '#6E6E73', textTransform: 'uppercase' },
  input: { marginHorizontal: 20, marginTop: 6, borderWidth: 1, borderColor: '#D1D1D6', borderRadius: 10, padding: 12, fontSize: 17 },
  error: { marginHorizontal: 20, marginTop: 6, color: '#D70015', fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: 20, marginTop: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#F2F2F7' },
  chipActive: { backgroundColor: '#111' },
  chipText: { fontSize: 15, color: '#111' },
  chipTextActive: { color: '#fff' },
  segment: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 8, backgroundColor: '#F2F2F7', borderRadius: 10, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  segActive: { backgroundColor: '#fff' },
  segText: { fontSize: 14, color: '#6E6E73' },
  segTextActive: { color: '#111', fontWeight: '600' },
  exRow: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#E5E5EA' },
  swatch: { width: 48, height: 48, borderRadius: 10 },
  dots: { flexDirection: 'row', gap: 3, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5E5EA' },
  dotOn: { backgroundColor: '#34C759' },
});
