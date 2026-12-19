import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { NoteBadge } from './note-badge';
import { HomeColors } from './home-theme';
import type { Note } from './notes-data';

type Props = {
  note: Note;
  onPress?: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
};

export function NoteCard({ note, onPress, onDelete, isDeleting = false }: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.cardContent, pressed && styles.pressed]}
      >
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {note.title}
          </Text>
          {note.badge ? (
            <NoteBadge label={note.badge.label} icon={note.badge.icon} />
          ) : null}
        </View>

        <Text style={styles.excerpt} numberOfLines={2}>
          {note.excerpt}
        </Text>

        {note.image ? (
          <Image source={{ uri: note.image }} style={styles.image} />
        ) : null}
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.date}>{note.date}</Text>
        {note.footerMeta ? (
          <View style={styles.meta}>
            <Ionicons
              name={note.footerMeta.icon}
              size={15}
              color={
                note.footerMeta.icon === 'attach'
                  ? HomeColors.primary
                  : HomeColors.textMuted
              }
            />
            {note.footerMeta.label ? (
              <Text style={styles.metaText}>{note.footerMeta.label}</Text>
            ) : null}
          </View>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hapus catatan ${note.title}`}
        disabled={isDeleting}
        onPress={onDelete}
        hitSlop={8}
        style={({ pressed }) => [
          styles.deleteButton,
          pressed && styles.pressed,
        ]}
      >
        {isDeleting ? (
          <ActivityIndicator size="small" color="#B42318" />
        ) : (
          <Ionicons name="trash-outline" size={16} color="#B42318" />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    backgroundColor: HomeColors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeColors.border,
    padding: 15,
    gap: 10,
  },
  cardContent: { gap: 9 },
  pressed: { opacity: 0.72 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingRight: 38,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: HomeColors.textTitle,
  },
  excerpt: { fontSize: 13, lineHeight: 19, color: HomeColors.textBody },
  image: {
    width: '100%',
    height: 152,
    borderRadius: 12,
    backgroundColor: HomeColors.border,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HomeColors.border,
  },
  date: { fontSize: 11, color: HomeColors.textMuted },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: HomeColors.textMuted },
  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
  },
});
