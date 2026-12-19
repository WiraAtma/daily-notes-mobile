import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DailyNotesIcon } from '@/components/ui/daily-notes-icon';
import { HomeColors } from './home-theme';

type Props = { onSearchPress?: () => void };

export function HomeHeader({ onSearchPress }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <DailyNotesIcon size={28} borderRadius={8} />
        <Text style={styles.title}>Daily Notes</Text>
      </View>

      <View style={styles.right}>
        {onSearchPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buka pencarian"
            onPress={onSearchPress}
            hitSlop={8}
            style={({ pressed }) => [
              styles.searchButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="search-outline" size={18} color={HomeColors.primary} />
          </Pressable>
        ) : null}
      </View>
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
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 18, fontWeight: '700', color: HomeColors.textTitle },
  searchButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: HomeColors.primarySoft,
  },
  pressed: { opacity: 0.72 },
});