import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import {
  type ComponentRef,
  Fragment,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useNotes } from '@/hooks/use-notes';
import { htmlToPlainText } from '@/services/notes';

const FREQUENT_TAGS = ['#desain', '#wireframe', '#belanja', '#rapat'];

type SortOrder = 'newest' | 'oldest';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text: string, keyword: string) {
  if (!keyword) return text;
  const regex = new RegExp(`(${escapeRegExp(keyword)})`, 'gi');
  const parts = text.split(regex);
  const lowerKeyword = keyword.toLowerCase();

  return parts.map((part, index) =>
    part.toLowerCase() === lowerKeyword ? (
      <Text key={`${index}-${part}`} style={styles.highlight}>
        {part}
      </Text>
    ) : (
      <Fragment key={`${index}-${part}`}>{part}</Fragment>
    ),
  );
}

function buildExcerpt(plainText: string, keyword: string): string {
  const compact = plainText.replace(/\s+/g, ' ').trim();
  if (!compact) return 'Belum ada isi catatan.';
  if (!keyword) return compact;

  const matchIndex = compact.toLowerCase().indexOf(keyword.toLowerCase());
  if (matchIndex <= 40) return compact;

  const start = Math.max(0, matchIndex - 30);
  return `...${compact.slice(start)}`;
}

function formatNoteDate(isoDate: string): { label: string; isToday: boolean } {
  const date = new Date(isoDate);
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    const time = date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return { label: `Hari ini, ${time}`, isToday: true };
  }

  return {
    label: date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    isToday: false,
  };
}

function extractTagLabel(plainText: string): string {
  const match = plainText.match(/#([a-zA-Z0-9_-]+)/);
  if (!match?.[1]) return 'Pribadi';
  return match[1].charAt(0).toUpperCase() + match[1].slice(1);
}

export default function SearchScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const query = Array.isArray(q) ? (q[0] ?? '') : (q ?? '');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { notes, isLoading, error, refresh } = useNotes();

  const updateQuery = (nextQuery: string) => {
    router.setParams({ q: nextQuery || undefined });
  };

  const trimmedQuery = query.trim();

  const filteredNotes = useMemo(() => {
    const normalized = trimmedQuery.toLowerCase();

    const mapped = notes.map((note) => {
      const plainContent = htmlToPlainText(note.content);
      return {
        note,
        plainContent,
        updatedTime: new Date(note.updated_at).getTime(),
      };
    });

    const matched = normalized
      ? mapped.filter(
          ({ note, plainContent }) =>
            note.title.toLowerCase().includes(normalized) ||
            plainContent.toLowerCase().includes(normalized),
        )
      : mapped;

    return matched.sort((a, b) =>
      sortOrder === 'newest'
        ? b.updatedTime - a.updatedTime
        : a.updatedTime - b.updatedTime,
    );
  }, [notes, sortOrder, trimmedQuery]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header Daily Notes */}
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Buka daftar catatan"
            onPress={() => router.push('/home')}
            hitSlop={8}
          >
            <Ionicons name="menu" size={24} color="#1E293B" />
          </Pressable>
          <Text style={styles.headerTitle}>Daily Notes</Text>
          <Pressable
            accessibilityLabel="Fokus pencarian"
            onPress={() => inputRef.current?.focus()}
            hitSlop={8}
          >
            <Ionicons name="search" size={22} color="#2563EB" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
          contentContainerStyle={styles.content}
        >
          {/* Judul + chip buku catatan */}
          <View style={styles.titleRow}>
            <Text style={[styles.title, styles.heading]}>Pencarian</Text>
            <View style={styles.notebookChip}>
              <Text style={styles.notebookChipText}>Semua Buku Catatan</Text>
            </View>
          </View>

          {/* Search bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#475569" />
            <TextInput
              ref={inputRef}
              value={query}
              onChangeText={updateQuery}
              placeholder="Cari judul atau isi catatan..."
              placeholderTextColor="#94A3B8"
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />
            {query.length > 0 ? (
              <Pressable
                accessibilityLabel="Hapus kata kunci pencarian"
                onPress={() => updateQuery('')}
                hitSlop={8}
                style={styles.clearButton}
              >
                <Ionicons name="close" size={14} color="#1E293B" />
              </Pressable>
            ) : null}
          </View>

          {/* Info hasil */}
          <View style={styles.resultInfoRow}>
            {trimmedQuery ? (
              <Text style={styles.resultInfo}>
                Ditemukan{' '}
                <Text style={styles.resultBold}>
                  {filteredNotes.length} catatan
                </Text>{' '}
                dengan kata kunci{' '}
                <Text style={styles.resultKeyword}>“{trimmedQuery}”</Text>
              </Text>
            ) : (
              <Text style={styles.resultInfo}>
                Menampilkan{' '}
                <Text style={styles.resultBold}>
                  {filteredNotes.length} catatan
                </Text>
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ubah urutan catatan"
              onPress={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
              }
              hitSlop={8}
              style={styles.sortButton}
            >
              <Ionicons name="swap-vertical" size={14} color="#475569" />
              <Text style={styles.sortText}>
                {sortOrder === 'newest' ? 'Terbaru' : 'Terlama'}
              </Text>
            </Pressable>
          </View>

          {/* Status & Daftar hasil */}
          {isLoading && notes.length === 0 ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color="#2563EB" />
            </View>
          ) : error ? (
            <View style={styles.statusBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={refresh} hitSlop={8}>
                <Text style={styles.retryText}>Coba lagi</Text>
              </Pressable>
            </View>
          ) : filteredNotes.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="search-outline" size={28} color="#94A3B8" />
              <Text style={styles.emptyTitle}>
                {trimmedQuery
                  ? 'Tidak ada catatan yang cocok'
                  : 'Belum ada catatan'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {trimmedQuery
                  ? `Coba gunakan kata kunci lain selain “${trimmedQuery}”.`
                  : 'Buat catatan baru untuk mulai mencari.'}
              </Text>
            </View>
          ) : (
            filteredNotes.map(({ note, plainContent }, index) => {
              const { label: dateLabel, isToday } = formatNoteDate(
                note.updated_at,
              );
              const excerpt = buildExcerpt(plainContent, trimmedQuery);
              const tagLabel = extractTagLabel(plainContent);

              return (
                <Pressable
                  key={note.id}
                  onPress={() =>
                    router.push({
                      pathname: '/home/[id]',
                      params: { id: String(note.id) },
                    })
                  }
                  style={({ pressed }) => [
                    styles.card,
                    index > 0 && styles.cardSpacing,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {renderHighlightedText(note.title, trimmedQuery)}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color="#94A3B8"
                    />
                  </View>
                  <Text style={styles.cardExcerpt} numberOfLines={2}>
                    {renderHighlightedText(excerpt, trimmedQuery)}
                  </Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.cardMeta}>
                      <Ionicons
                        name={isToday ? 'time-outline' : 'calendar-outline'}
                        size={14}
                        color="#64748B"
                      />
                      <Text style={styles.cardTime}>{dateLabel}</Text>
                    </View>
                    <View style={styles.cardTagWrap}>
                      <View style={styles.cardTag}>
                        <Text style={styles.cardTagText}>{tagLabel}</Text>
                      </View>
                      {isToday ? <View style={styles.dot} /> : null}
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}

          <View style={styles.divider} />

          {/* Sering dicari */}
          <Text style={styles.sectionLabel}>Sering Dicari</Text>
          <View style={styles.tagRow}>
            {FREQUENT_TAGS.map((tag) => (
              <Pressable
                key={tag}
                onPress={() => updateQuery(tag)}
                style={styles.tagChip}
              >
                <Text style={styles.tagChipText}>{tag}</Text>
              </Pressable>
            ))}
          </View>

          {/* Tips */}
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={18} color="#1D4ED8" />
            </View>
            <View style={styles.tipBody}>
              <Text style={styles.tipTitle}>Tips Pencarian Cepat</Text>
              <Text style={styles.tipText}>
                Ketik kata kunci judul atau isi catatan untuk mencari. Anda juga
                dapat menggunakan tag seperti{' '}
                <Text
                  onPress={() => updateQuery('#kampus')}
                  style={styles.tipLink}
                >
                  #kampus
                </Text>{' '}
                atau rentang tanggal.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  title: {
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: 12,
    paddingBottom: BottomTabInset + 96,
  },

  scroll: {
    alignSelf: 'stretch',
    marginHorizontal: -Spacing.four,
  },

  // Header
  header: {
    alignSelf: 'stretch',
    marginHorizontal: -Spacing.four,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: Spacing.three,
    backgroundColor: '#F8FAFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E9F2',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    color: '#0F172A',
  },

  // Judul
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  notebookChip: {
    backgroundColor: '#E8EEFF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  notebookChipText: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '500',
  },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#D5DDF5',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
    paddingVertical: 0,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Info hasil
  resultInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 16,
    marginBottom: 14,
  },
  resultInfo: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
  },
  resultBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  resultKeyword: {
    color: '#1D4ED8',
    fontWeight: '500',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sortText: {
    fontSize: 12,
    color: '#475569',
  },

  // Status & empty
  statusBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    color: '#B42318',
    textAlign: 'center',
  },
  retryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },

  // Kartu hasil
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },
  cardSpacing: {
    marginTop: 12,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
    color: '#0F172A',
  },
  cardExcerpt: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginTop: 4,
  },
  highlight: {
    backgroundColor: '#DBE5FF',
    color: '#1D4ED8',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
    marginTop: 12,
    paddingTop: 10,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTime: {
    fontSize: 12,
    color: '#64748B',
  },
  cardTagWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTag: {
    backgroundColor: '#EEF2FF',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  cardTagText: {
    fontSize: 12,
    color: '#1E3A8A',
    fontWeight: '500',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#CBD5E1',
    marginTop: 24,
    marginBottom: 18,
  },

  // Sering dicari
  sectionLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 10,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tagChipText: {
    fontSize: 14,
    color: '#475569',
  },

  // Tips
  tipCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F1F5FF',
    borderWidth: 1,
    borderColor: '#DCE4F7',
    borderRadius: 16,
    padding: 16,
    marginTop: 30,
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#DBE5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBody: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
  },
  tipLink: {
    color: '#1D4ED8',
  },
});
