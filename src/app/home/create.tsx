import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AiBottomSheet } from '@/components/feature/create/ai-bottom-sheet';
import { CreateHeader } from '@/components/feature/create/create-header';
import {
  EditorHistoryButtons,
  ImageResizeControls,
} from '@/components/feature/create/editor-controls';
import { editorSelectionScript } from '@/components/feature/create/editor-selection';
import { FadeInView } from '@/components/feature/create/fade-in-view';
import { HomeColors } from '@/components/feature/home/home-theme';
import { NOTE_CONTENT_CSS } from '@/constants/note-content';
import { MaxContentWidth } from '@/constants/theme';
import { useAiGeneration } from '@/hooks/use-ai-generation';
import { useNoteImagePicker } from '@/hooks/use-note-image-picker';
import { useAuth } from '@/providers/auth-provider';
import {
  createNote,
  getImageObjectKeys,
  htmlToPlainText,
} from '@/services/notes';
import { getErrorMessage } from '@/utils/errors';
import { appendHtmlContent, markdownToHtml } from '@/utils/markdown';

export default function CreateNoteScreen() {
  const editor = useRef<RichEditor>(null);
  const scrollRef = useRef<ScrollView>(null);
  const editorY = useRef(0);
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const ai = useAiGeneration();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [selectedImageKey, setSelectedImageKey] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [selectedImageWidth, setSelectedImageWidth] = useState(100);
  const [contentHeight, setContentHeight] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const editorHeight = Math.max(contentHeight, 260);
  const [isAiVisible, setIsAiVisible] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isUploading, openImagePicker } = useNoteImagePicker({
    accessToken,
    editorRef: editor,
    onError: setError,
  });

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setIsKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setIsKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Cadangan: editor tidak pernah tersembunyi selamanya.
  useEffect(() => {
    const timer = setTimeout(() => setIsEditorReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = async () => {
    if (isUploading) {
      setError('Tunggu hingga foto selesai diunggah sebelum menyimpan.');
      return;
    }
    if (!title.trim()) {
      setError('Judul catatan wajib diisi.');
      return;
    }
    if (!accessToken) {
      setError('Sesi login tidak ditemukan. Silakan masuk kembali.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      await createNote(accessToken, { title: title.trim(), content });
      router.back();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditorMessage = (message: { type: string; data?: unknown }) => {
    if (typeof message.data !== 'object' || message.data === null) return;
    const data = message.data;
    if (message.type === 'APP_CONTENT_HEIGHT') {
      if ('height' in data && typeof data.height === 'number' && data.height > 0) {
        setContentHeight(Math.ceil(data.height));
      }
      return;
    }
    if (message.type !== 'APP_SELECTION_CHANGE') return;
    if ('text' in data && typeof data.text === 'string') setSelectedText(data.text);
    if ('imageKey' in data && typeof data.imageKey === 'string') {
      setSelectedImageKey(data.imageKey);
    }
    if ('imageUrl' in data && typeof data.imageUrl === 'string') {
      setSelectedImageUrl(data.imageUrl);
    }
    if ('imageWidth' in data && typeof data.imageWidth === 'number') {
      setSelectedImageWidth(data.imageWidth);
    }
  };

  const handleResizeImage = (delta: number) => {
    editor.current?.injectJavascript(
      `window.__resizeSelectedNoteImage && window.__resizeSelectedNoteImage(${delta}, ${JSON.stringify(selectedImageKey)}); true;`,
    );
  };

  const handleClipboardAction = async (action: 'copy' | 'cut' | 'paste') => {
    try {
      if (action === 'paste') {
        const pastedText = await Clipboard.getStringAsync();
        if (pastedText) editor.current?.insertText(pastedText);
        return;
      }
      if (!selectedText) return;
      await Clipboard.setStringAsync(selectedText);
      if (action === 'cut') {
        editor.current?.insertText('');
        setSelectedText('');
      }
    } catch (cause) {
      Alert.alert('Clipboard tidak tersedia', getErrorMessage(cause));
    }
  };

  const handleOpenAi = () => {
    ai.clear();
    setIsAiVisible(true);
  };

  const handleGenerate = async (prompt: string) => {
    const noteContext = selectedText || htmlToPlainText(content);
    const context = noteContext
      ? `\n\n${selectedText ? 'Konteks catatan yang dipilih' : 'Konteks catatan'}:\n${noteContext.slice(0, 16000)}`
      : '';
    await ai.generate(
      `${prompt}${context}`.slice(0, 20000),
      selectedImageKey ? [selectedImageKey] : getImageObjectKeys(content),
    );
  };

  const handleInsertAnswer = () => {
    if (!ai.output) return;
    const combined = appendHtmlContent(content, markdownToHtml(ai.output));
    setContent(combined);
    editor.current?.setContentHTML(combined);
    setSelectedText('');
    setSelectedImageKey('');
    setSelectedImageUrl('');
    setIsAiVisible(false);
  };

  const handleCopyAnswer = async () => {
    if (!ai.output) return;
    try {
      await Clipboard.setStringAsync(ai.output);
    } catch (cause) {
      Alert.alert('Tidak dapat menyalin', getErrorMessage(cause));
    }
  };

  const handleCursorPosition = (offsetY: number) => {
    scrollRef.current?.scrollTo({
      y: Math.max(editorY.current + offsetY - 120, 0),
      animated: true,
    });
  };

  const wordCount = content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <KeyboardAvoidingView style={styles.flex} behavior="padding">
          <CreateHeader
            onBack={() => router.back()}
            onSave={handleSave}
            isSaving={isSaving || isUploading}
          />

          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.content}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={HomeColors.textMuted} />
              <Text style={styles.metaText}>
                Dibuat: {new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
              </Text>
            </View>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Judul catatan"
              placeholderTextColor={HomeColors.textMuted}
              multiline
              maxLength={255}
              style={styles.titleInput}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}
            {isUploading ? <Text style={styles.uploading}>Mengunggah foto...</Text> : null}

            <View
              onLayout={(e) => (editorY.current = e.nativeEvent.layout.y)}
              style={{ height: editorHeight }}
            >
              <FadeInView ready={isEditorReady} style={{ height: editorHeight }}>
                <RichEditor
                  ref={editor}
                  useContainer={false}
                  scrollEnabled={false}
                  nestedScrollEnabled={false}
                  overScrollMode="never"
                  initialContentHTML={content}
                  placeholder="Tulis catatanmu di sini..."
                  containerStyle={styles.editorContainer}
                  editorStyle={{
                    backgroundColor: '#FFFFFF',
                    color: HomeColors.textTitle,
                    placeholderColor: HomeColors.textMuted,
                    caretColor: HomeColors.primary,
                    contentCSSText: `font-size: 16px; line-height: 1.65; padding: 0; ${NOTE_CONTENT_CSS}`,
                  }}
                  initialHeight={editorHeight}
                  onChange={setContent}
                  onMessage={handleEditorMessage}
                  editorInitializedCallback={() => {
                    editor.current?.injectJavascript(editorSelectionScript);
                    setTimeout(() => setIsEditorReady(true), 60);
                  }}
                  onCursorPosition={handleCursorPosition}
                  style={{ height: editorHeight, backgroundColor: '#FFFFFF' }}
                />
              </FadeInView>
            </View>
          </ScrollView>

          {!isAiVisible ? (
            <View style={styles.selectionBarWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.selectionToolbar}
              >
                {selectedImageKey ? (
                  <>
                    {selectedImageUrl ? (
                      <Image source={{ uri: selectedImageUrl }} style={styles.imageThumb} />
                    ) : null}
                    <ImageResizeControls
                      widthPercent={selectedImageWidth}
                      onResize={handleResizeImage}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Batalkan pilihan gambar"
                      hitSlop={6}
                      onPress={() => {
                        setSelectedImageKey('');
                        setSelectedImageUrl('');
                      }}
                      style={styles.clearImageBtn}
                    >
                      <Ionicons name="close-circle" size={18} color="#64748B" />
                    </Pressable>
                  </>
                ) : selectedText ? (
                  <>
                    <SelectionAction
                      label="Salin"
                      icon="copy-outline"
                      onPress={() => void handleClipboardAction('copy')}
                    />
                    <SelectionAction
                      label="Potong"
                      icon="cut-outline"
                      onPress={() => void handleClipboardAction('cut')}
                    />
                    <SelectionAction
                      label="Paste"
                      icon="clipboard-outline"
                      onPress={() => void handleClipboardAction('paste')}
                    />
                  </>
                ) : (
                  <SelectionAction
                    label="Paste"
                    icon="clipboard-outline"
                    onPress={() => void handleClipboardAction('paste')}
                  />
                )}
                <Pressable
                  accessibilityRole="button"
                  onPress={handleOpenAi}
                  style={styles.askAiAction}
                >
                  <Ionicons name="sparkles" size={14} color="#FFFFFF" />
                  <Text style={styles.askAiText}>
                    {selectedText || selectedImageKey ? 'Tanya AI yang dipilih' : 'Tanya AI'}
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          ) : null}

          {!isAiVisible ? (
            <View
              style={[
                styles.toolbar,
                { paddingBottom: isKeyboardVisible ? 0 : insets.bottom },
              ]}
            >
              <RichToolbar
                getEditor={() => editor.current!}
                actions={[
                  actions.setBold,
                  actions.setItalic,
                  actions.insertBulletsList,
                  actions.insertOrderedList,
                  actions.checkboxList,
                  actions.insertImage,
                ]}
                onPressAddImage={openImagePicker}
                iconTint={HomeColors.textBody}
                selectedIconTint={HomeColors.primary}
                disabledIconTint={HomeColors.textMuted}
                iconSize={19}
                style={styles.richToolbar}
                flatContainerStyle={styles.toolbarItems}
              />
              <Text style={styles.wordCount}>{wordCount} kata</Text>
              <EditorHistoryButtons editorRef={editor} />
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>

      <AiBottomSheet
        visible={isAiVisible}
        selectedText={selectedText}
        hasSelectedImage={Boolean(selectedImageKey)}
        selectedImageUrl={selectedImageUrl}
        isLoading={ai.isLoading}
        output={ai.output}
        error={ai.error}
        onClose={() => setIsAiVisible(false)}
        onGenerate={handleGenerate}
        onInsert={handleInsertAnswer}
        onCopy={() => void handleCopyAnswer()}
      />
    </View>
  );
}

function SelectionAction({
  label,
  icon,
  onPress,
  disabled = false,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.selectionAction, disabled && styles.disabledAction]}
    >
      <Ionicons name={icon} size={15} color="#27334D" />
      <Text style={styles.selectionActionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: HomeColors.card,
  },
  safeArea: { flex: 1, width: '100%', maxWidth: MaxContentWidth },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  metaText: { fontSize: 12, color: HomeColors.textMuted },
  titleInput: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: HomeColors.textTitle,
    paddingVertical: 4,
    marginBottom: 10,
  },
  editor: { minHeight: 260 },
  editorContainer: { backgroundColor: '#FFFFFF' },
  error: { marginBottom: 10, color: '#B42318', fontSize: 12 },
  uploading: { marginBottom: 10, color: HomeColors.primary, fontSize: 12 },
  selectionBarWrap: {
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: HomeColors.border,
  },
  selectionToolbar: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  imageThumb: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#DDE3EF',
  },
  clearImageBtn: {
    padding: 2,
  },
  selectionAction: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectionActionText: { fontSize: 11.5, fontWeight: '600', color: '#27334D' },
  disabledAction: { opacity: 0.4 },
  askAiAction: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: HomeColors.primary,
  },
  askAiText: { fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' },
  toolbar: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: HomeColors.border,
    backgroundColor: '#FFFFFF',
  },
  richToolbar: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  toolbarItems: { flex: 1, backgroundColor: 'transparent' },
  wordCount: { fontSize: 11, color: HomeColors.textMuted, marginLeft: 4 },
});