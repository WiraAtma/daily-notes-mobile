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
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeHeader } from '@/components/feature/home/home-header';
import { SkeletonPulse } from '@/components/ui/skeleton-pulse';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useNotes } from '@/hooks/use-notes';
import { htmlToPlainText } from '@/services/notes';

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

function SearchSkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={[styles.skeletonBlock, styles.skeletonTitle]} />
      <View style={[styles.skeletonBlock, styles.skeletonLine]} />
      <View style={[styles.skeletonBlock, styles.skeletonShortLine]} />
      <View style={styles.skeletonFooter}>
        <View style={[styles.skeletonBlock, styles.skeletonDate]} />
        <View style={[styles.skeletonBlock, styles.skeletonTag]} />
      </View>
    </View>
  );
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
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          style={styles.scroll}
          contentContainerStyle={styles.content}
        >
          <HomeHeader />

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
            <SkeletonPulse>
              <View style={styles.skeletonList}>
                {Array.from({ length: 7 }, (_, index) => (
                  <SearchSkeletonCard key={`search-skeleton-${index}`} />
                ))}
              </View>
            </SkeletonPulse>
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
    maxWidth: MaxContentWidth,
  },
  title: {
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: 0,
    paddingBottom: Spacing.four,
  },

  scroll: {
    alignSelf: 'stretch',
    marginHorizontal: -Spacing.four,
  },

  // Judul
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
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
  skeletonList: {
    gap: 12,
  },
  skeletonCard: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  skeletonBlock: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E8EBF2',
  },
  skeletonTitle: {
    width: '68%',
    height: 18,
    marginBottom: 12,
  },
  skeletonLine: {
    width: '100%',
    marginBottom: 8,
  },
  skeletonShortLine: {
    width: '76%',
  },
  skeletonFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
  },
  skeletonDate: {
    width: 82,
    height: 10,
  },
  skeletonTag: {
    width: 64,
    height: 21,
    borderRadius: 6,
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

});
