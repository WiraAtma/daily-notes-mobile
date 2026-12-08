import * as ImagePicker from 'expo-image-picker';
import { type RefObject, useState } from 'react';
import { Alert, Platform } from 'react-native';
import type { RichEditor } from 'react-native-pell-rich-editor';

import { uploadNoteImage } from '@/services/notes';
import { getErrorMessage } from '@/utils/errors';

type ImageSource = 'camera' | 'gallery';

type UseNoteImagePickerOptions = {
  accessToken: string | null;
  editorRef: RefObject<RichEditor | null>;
  onError: (message: string | null) => void;
};

function buildInsertImageBelowScript(
  src: string,
  objectKey: string,
  alt: string,
): string {
  const payload = JSON.stringify({ src, objectKey, alt });
  return `
    (function () {
      var data = ${payload};
      var root = document.querySelector('.pell-content') || document.getElementById('editor') || document.body;
      if (!root) return;
      var img = document.createElement('img');
      img.setAttribute('src', data.src);
      img.setAttribute('data-object-key', data.objectKey);
      img.setAttribute('alt', data.alt);
      img.style.width = '100%';
      img.style.height = 'auto';

      var p = document.createElement('p');
      p.appendChild(document.createElement('br'));

      var sel = window.getSelection();
      var inserted = false;
      if (sel && sel.rangeCount > 0) {
        var range = sel.getRangeAt(0);
        if (root.contains(range.commonAncestorContainer)) {
          range.deleteContents();
          var frag = document.createDocumentFragment();
          frag.appendChild(img);
          frag.appendChild(p);
          range.insertNode(frag);
          inserted = true;
        }
      }
      if (!inserted) {
        root.appendChild(img);
        root.appendChild(p);
      }

      var nextRange = document.createRange();
      nextRange.setStart(p, 0);
      nextRange.collapse(true);
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(nextRange);
      }
      root.focus();
      root.dispatchEvent(new Event('input', { bubbles: true }));
    })();
    true;
  `;
}

/**
 * Provides camera and gallery image picking + upload for RichEditor notes.
 */
export function useNoteImagePicker({
  accessToken,
  editorRef,
  onError,
}: UseNoteImagePickerOptions) {
  const [isUploading, setIsUploading] = useState(false);

  const pickImage = async (source: ImageSource) => {
    if (isUploading) return;
    if (!accessToken) {
      onError('Silakan masuk untuk menambahkan foto.');
      return;
    }

    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        onError(
          source === 'camera'
            ? 'Izin kamera diperlukan untuk mengambil foto.'
            : 'Izin galeri diperlukan untuk memilih foto.',
        );
        return;
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              quality: 0.85,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              quality: 0.85,
            });

      if (result.canceled) return;

      const image = result.assets[0];
      if (!image) return;

      setIsUploading(true);
      onError(null);
      const uploaded = await uploadNoteImage(
        accessToken,
        image.uri,
        image.fileName ?? 'catatan.jpg',
        image.mimeType ?? null,
        image.fileSize ?? null,
      );
      editorRef.current?.injectJavascript(
        buildInsertImageBelowScript(
          uploaded.downloadUrl,
          uploaded.objectKey,
          image.fileName ?? 'Foto catatan',
        ),
      );
      editorRef.current?.focusContentEditor();
    } catch (cause) {
      onError(getErrorMessage(cause));
    } finally {
      setIsUploading(false);
    }
  };

  const openImagePicker = () => {
    if (isUploading) return;
    if (!accessToken) {
      onError('Silakan masuk untuk menambahkan foto.');
      return;
    }
    if (Platform.OS === 'web') {
      void pickImage('gallery');
      return;
    }
    Alert.alert('Tambah Gambar', 'Pilih sumber gambar untuk catatan:', [
      { text: 'Kamera', onPress: () => void pickImage('camera') },
      { text: 'Galeri', onPress: () => void pickImage('gallery') },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  return { isUploading, openImagePicker };
}
