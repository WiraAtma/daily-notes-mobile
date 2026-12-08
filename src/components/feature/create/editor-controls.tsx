import { Ionicons } from '@expo/vector-icons';
import type { RefObject } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { actions, type RichEditor } from 'react-native-pell-rich-editor';

import { HomeColors } from '@/components/feature/home/home-theme';

type EditorHistoryButtonsProps = {
  editorRef: RefObject<RichEditor | null>;
};

/**
 * Undo and redo action buttons for the bottom-right editor toolbar.
 */
export function EditorHistoryButtons({ editorRef }: EditorHistoryButtonsProps) {
  return (
    <View style={styles.historyRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Undo"
        hitSlop={6}
        onPress={() => editorRef.current?.sendAction(actions.undo, 'result')}
        style={({ pressed }) => [styles.historyBtn, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-undo-outline" size={18} color={HomeColors.textBody} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Redo"
        hitSlop={6}
        onPress={() => editorRef.current?.sendAction(actions.redo, 'result')}
        style={({ pressed }) => [styles.historyBtn, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-redo-outline" size={18} color={HomeColors.textBody} />
      </Pressable>
    </View>
  );
}

type ImageResizeControlsProps = {
  widthPercent: number;
  onResize: (delta: number) => void;
};

/**
 * Compact shrink/enlarge controls for the currently selected image in edit mode.
 */
export function ImageResizeControls({
  widthPercent,
  onResize,
}: ImageResizeControlsProps) {
  const canShrink = widthPercent > 25;
  const canEnlarge = widthPercent < 100;

  return (
    <View style={styles.resizeRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Kecilkan gambar"
        disabled={!canShrink}
        hitSlop={6}
        onPress={() => onResize(-15)}
        style={({ pressed }) => [
          styles.resizeBtn,
          !canShrink && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="remove" size={15} color={HomeColors.textTitle} />
      </Pressable>
      <Text style={styles.resizeLabel}>{widthPercent}%</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Besarkan gambar"
        disabled={!canEnlarge}
        hitSlop={6}
        onPress={() => onResize(15)}
        style={({ pressed }) => [
          styles.resizeBtn,
          !canEnlarge && styles.disabled,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="add" size={15} color={HomeColors.textTitle} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
    paddingLeft: 8,
    borderLeftWidth: 1,
    borderLeftColor: '#E5E8EF',
  },
  historyBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#F4F6FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2EE',
  },
  resizeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F4FA',
  },
  resizeLabel: {
    minWidth: 34,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: HomeColors.textTitle,
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.65,
  },
});
