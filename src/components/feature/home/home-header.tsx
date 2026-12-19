import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DailyNotesIcon } from '@/components/ui/daily-notes-icon';
import { useProfile } from '@/hooks/use-profile';
import { HomeColors } from './home-theme';

type Props = { onProfilePress?: () => void };

export function HomeHeader({ onProfilePress }: Props) {
  const { profile } = useProfile();
  const initials = profile?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'DN';

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <DailyNotesIcon size={28} borderRadius={8} />
        <Text style={styles.title}>Daily Notes</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buka profil"
        onPress={onProfilePress}
        style={styles.right}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  title: { fontSize: 18, fontWeight: '700', color: HomeColors.textTitle },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#253FA8',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
});