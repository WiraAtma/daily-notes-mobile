import { Image } from 'expo-image';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type DailyNotesIconProps = {
  size?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

const ICON_SOURCE = require('@/assets/images/icon-daily-notes.svg');

/**
 * Renders the Daily Notes SVG brand icon using expo-image.
 */
export function DailyNotesIcon({
  size = 28,
  borderRadius,
  style,
}: DailyNotesIconProps) {
  const radius = borderRadius ?? Math.round(size * 0.24);

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: radius },
        style,
      ]}
    >
      <Image
        accessibilityLabel="Ikon Daily Notes"
        contentFit="cover"
        source={ICON_SOURCE}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
