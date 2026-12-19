import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FabButton } from '@/components/feature/home/fab-button';
import { HomeHeader } from '@/components/feature/home/home-header';
import { HomeColors } from '@/components/feature/home/home-theme';
import { NoteCard } from '@/components/feature/home/note-card';
import { SkeletonPulse } from '@/components/ui/skeleton-pulse';
import { useNotes } from '@/hooks/use-notes';
import { useAuth } from '@/providers/auth-provider';
import { ApiError } from '@/services/api';
import { deleteNote, getFirstImageUrl, htmlToPlainText } from '@/services/notes';
import { getErrorMessage } from '@/utils/errors';
import type { Note } from '@/components/feature/home/notes-data';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

type HomeNote = Note & { updatedAt: number };
type NoteSection = { key: string; title: string; notes: HomeNote[] };

function groupNotesByDate(notes: HomeNote[]): NoteSection[] {
  const now = new Date();
  const groups = new Map<string, NoteSection>();
  const sortedNotes = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

  sortedNotes.forEach((note) => {
    const date = new Date(note.updatedAt);
    const isToday =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    const isThisMonth =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth();
    const monthName = date.toLocaleDateString('id-ID', { month: 'short' });
    const monthTitle = `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)}`;
    const title = isToday
      ? 'Hari ini'
      : isThisMonth
        ? 'Bulan ini'
        : `${monthTitle}${date.getFullYear() < now.getFullYear() ? ` ${date.getFullYear()}` : ''}`;
    const key = isToday
      ? 'today'
      : isThisMonth
        ? 'this-month'
        : `${date.getFullYear()}-${date.getMonth()}`;

    const section = groups.get(key) ?? { key, title, notes: [] };
    section.notes.push(note);
    groups.set(key, section);
  });

  return Array.from(groups.values());
}

function NoteCardSkeleton() {
  return (
    <View style={styles.skeletonCard}>
      <View style={[styles.skeletonBlock, styles.skeletonTitle]} />
      <View style={styles.skeletonLines}>
        <View style={[styles.skeletonBlock, styles.skeletonLine]} />
        <View style={[styles.skeletonBlock, styles.skeletonShortLine]} />
      </View>
      <View style={styles.skeletonFooter}>
        <View style={[styles.skeletonBlock, styles.skeletonDate]} />
      </View>
      <View style={styles.skeletonDelete} />
    </View>
  );
}

export default function HomeScreen() {
  const { notes, isLoading, error, refresh } = useNotes();
  const { accessToken } = useAuth();
  const [deletingNoteId, setDeletingNoteId] = useState<number | null>(null);

  const handleDeleteNote = (id: string, title: string) => {
    Alert.alert(
      'Hapus catatan?',
      `Catatan "${title}" akan dihapus permanen.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => void confirmDeleteNote(Number(id)),
        },
      ],
    );
  };

  const confirmDeleteNote = async (id: number) => {
    if (!accessToken) {
      Alert.alert('Tidak dapat menghapus', 'Sesi login tidak ditemukan. Silakan masuk kembali.');
      return;
    }

    setDeletingNoteId(id);
    try {
      await deleteNote(accessToken, id);
      refresh();
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) return;
      Alert.alert('Gagal menghapus catatan', getErrorMessage(cause));
    } finally {
      setDeletingNoteId(null);
    }
  };

  const cards: HomeNote[] = notes.map((note) => {
    const updatedAt = new Date(note.updated_at);
    return {
      id: String(note.id),
      title: note.title,
      excerpt: htmlToPlainText(note.content) || 'Belum ada isi catatan.',
      date: updatedAt.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      }),
      category: 'Pribadi',
      image: getFirstImageUrl(note.content),
      updatedAt: updatedAt.getTime(),
    };
  });
  const sections = groupNotesByDate(cards);
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <HomeHeader
            onSearchPress={() => router.push('/search')}
          />
          <View style={styles.heading}>
            <View>
              <Text style={styles.dateLabel}>{todayLabel}</Text>
              <Text style={styles.title}>Catatan</Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.count}>{cards.length}</Text>
              <Text style={styles.countLabel}>catatan</Text>
            </View>
          </View>

          {sections.map((section) => (
            <View key={section.key} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.list}>
                {section.notes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() =>
                      router.push({
                        pathname: '/home/[id]',
                        params: { id: note.id },
                      })
                    }
                    onDelete={() => handleDeleteNote(note.id, note.title)}
                    isDeleting={deletingNoteId === Number(note.id)}
                  />
                ))}
              </View>
            </View>
          ))}

          {isLoading && cards.length === 0 ? (
            <SkeletonPulse>
              <View style={styles.skeletonList}>
                {Array.from({ length: 7 }, (_, index) => (
                  <NoteCardSkeleton key={`note-skeleton-${index}`} />
                ))}
              </View>
            </SkeletonPulse>
          ) : null}
          {isLoading && cards.length > 0 ? (
            <ActivityIndicator style={styles.status} color={HomeColors.primary} />
          ) : null}
          {error ? (
            <View style={styles.status}>
              <Text style={styles.statusText}>{error}</Text>
              <Pressable onPress={refresh} hitSlop={8}>
                <Text style={styles.retry}>Coba lagi</Text>
              </Pressable>
            </View>
          ) : null}
          {!isLoading && !error && cards.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Belum ada catatan</Text>
              <Text style={styles.emptyText}>Buat catatan pertamamu sekarang.</Text>
            </View>
          ) : null}
        </ScrollView>

        <FabButton
          onPress={() => router.push('/home/create')}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: HomeColors.background,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingBottom: BottomTabInset + 96,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 18,
  },
  dateLabel: {
    marginBottom: 3,
    fontSize: 12,
    fontWeight: '500',
    color: HomeColors.textMuted,
  },
  title: {
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: HomeColors.textTitle,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginBottom: 3,
    borderRadius: 999,
    backgroundColor: HomeColors.primarySoft,
  },
  count: {
    fontSize: 13,
    fontWeight: '700',
    color: HomeColors.primary,
  },
  countLabel: {
    fontSize: 12,
    color: HomeColors.textBody,
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '700',
    color: HomeColors.textTitle,
  },
  list: { gap: 14 },
  skeletonList: { gap: 14 },
  skeletonCard: {
    position: 'relative',
    gap: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: HomeColors.border,
    borderRadius: 18,
    backgroundColor: HomeColors.card,
  },
  skeletonBlock: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E8EBF2',
  },
  skeletonTitle: {
    width: '60%',
    height: 20,
    marginRight: 40,
  },
  skeletonLines: { gap: 8 },
  skeletonLine: { width: '100%' },
  skeletonShortLine: { width: '72%' },
  skeletonFooter: {
    marginTop: 2,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HomeColors.border,
  },
  skeletonDate: { width: 76, height: 10 },
  skeletonDelete: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E8EBF2',
  },
  status: { alignItems: 'center', marginTop: 28, gap: 8 },
  statusText: { color: HomeColors.textMuted, textAlign: 'center', fontSize: 13 },
  retry: { color: HomeColors.primary, fontWeight: '700', fontSize: 13 },
  empty: {
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 30,
    gap: 6,
    borderWidth: 1,
    borderColor: HomeColors.border,
    borderRadius: 18,
    backgroundColor: HomeColors.card,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: HomeColors.textTitle },
  emptyText: { fontSize: 13, color: HomeColors.textMuted, textAlign: 'center' },
});