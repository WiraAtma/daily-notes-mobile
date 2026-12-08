# PRD-NOTE-001: Notes (CRUD, Rich Editor, Media & AI)

## 1. Feature Information

| Atribut | Detail |
| :--- | :--- |
| **Document ID** | PRD-NOTE-001 |
| **Feature Name** | Notes Management |
| **Platform** | Mobile & Web (React Native / Expo Router) |
| **Status** | Implemented |
| **Source Files** | [home/index.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/(tabs)/home/index.tsx), [create.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/home/create.tsx), [[id].tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/home/%5Bid%5D.tsx), [use-notes.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-notes.ts), [notes.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/notes.ts), [use-note-image-picker.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-note-image-picker.ts), [use-ai-generation.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-ai-generation.ts) |

---

## 2. Overview

Fitur Notes adalah fitur utama aplikasi Daily Notes yang menyediakan operasi CRUD (Create, Read, Update, Delete) catatan harian yang terintegrasi dengan backend API. Catatan mendukung konten *rich text* HTML menggunakan `RichEditor` (`react-native-pell-rich-editor`), lampiran gambar dari kamera atau galeri yang diunggah melalui *presigned URL*, serta asisten AI (*Tanya AI*) untuk membantu menyusun atau menjawab pertanyaan berdasarkan konteks catatan.

Untuk pencarian catatan, aplikasi menyediakan mekanisme pencarian lokal pada tab `Cari` (didokumentasikan secara terpisah pada `PRD-SEARCH-001`).

---

## 3. Objectives

- Menyediakan daftar catatan harian pengguna yang selalu diperbarui setiap kali halaman mendapat fokus.
- Memungkinkan pengguna membuat, melihat detail, mengubah (*edit*), dan menghapus catatan secara persisten melalui API.
- Mendukung pemformatan teks dasar, daftar/checkbox, serta penyisipan dan pengaturan ukuran gambar dalam catatan.
- Menyediakan integrasi *Tanya AI* berbasis konteks teks atau gambar catatan.

---

## 4. User Stories

- **US-NOTE-001**: Sebagai pengguna, saya ingin melihat daftar seluruh catatan saya beserta ringkasan isi, gambar pratinjau, dan tanggal pembaruan.
- **US-NOTE-002**: Sebagai pengguna, saya ingin membuat catatan baru dengan judul, isi *rich text*, dan lampiran foto.
- **US-NOTE-003**: Sebagai pengguna, saya ingin membuka halaman detail catatan untuk membaca isi catatan secara utuh dan beralih ke mode edit jika ingin memperbaruinya.
- **US-NOTE-004**: Sebagai pengguna, saya ingin menghapus catatan yang tidak lagi diperlukan dengan konfirmasi terlebih dahulu.
- **US-NOTE-005**: Sebagai pengguna, saya ingin mencari catatan tertentu melalui tab Pencarian.

---

## 5. Functional Requirements

| ID | Requirement | Deskripsi Implementasi Aktual |
| :--- | :--- | :--- |
| **FR-001** | **Daftar Catatan (Read List)** | `HomeScreen` menggunakan hook `useNotes()` yang memanggil `GET /notes?limit=100` setiap kali layar mendapat fokus (`useFocusEffect`). |
| **FR-002** | **Refresh URL Gambar** | Setiap kali daftar atau detail catatan dimuat, `refreshNoteImageUrls` memindai tag `<img>` dengan atribut `data-object-key` dan memperbarui `src` menggunakan `EXPO_PUBLIC_IMAGE_URL` atau `POST /uploads/presigned-download-url`. |
| **FR-003** | **Membuat Catatan (Create)** | Menekan `FabButton` membuka `/home/create` (`CreateNoteScreen`). Pengguna mengisi judul (maksimal 255 karakter) dan konten HTML, lalu menekan `Simpan` untuk memanggil `POST /notes`. |
| **FR-004** | **Melihat Detail Catatan (Read Detail)** | Menekan kartu catatan membuka `/home/[id]` (`NoteDetailScreen`). Hook `useNote(noteId)` memvalidasi ID integer positif dan memanggil `GET /notes/{id}`. Mode baca merender HTML menggunakan `RenderHtml`. |
| **FR-005** | **Mengubah Catatan (Update)** | Pada `NoteDetailScreen`, tombol `Edit` mengaktifkan mode edit (`isEditing = true`) dengan draft judul dan konten pada `RichEditor`. Tombol `Simpan` memanggil `PUT /notes/{id}` dan memperbarui tampilan dengan respons terbaru. Tombol `Batal` membatalkan perubahan tanpa menyimpan. |
| **FR-006** | **Menghapus Catatan (Delete)** | Pada `HomeScreen`, tombol ikon tempat sampah pada `NoteCard` memunculkan dialog konfirmasi `Alert.alert`. Jika dikonfirmasi, aplikasi memanggil `DELETE /notes/{id}` lalu memuat ulang daftar catatan (`refresh()`). |
| **FR-007** | **Rich Text Editor & Toolbar** | Pada mode buat dan mode edit, `RichToolbar` menyediakan aksi *Bold*, *Italic*, *Bullet List*, *Ordered List*, *Checkbox List*, *Insert Image*, serta tombol *Undo/Redo* (`EditorHistoryButtons`) dan penghitung kata (`wordCount` pada halaman buat). |
| **FR-008** | **Lampiran & Resize Gambar** | `useNoteImagePicker` meminta izin kamera/galeri, mengunggah gambar (JPEG/PNG/WebP, maks 5 MiB) via `POST /uploads/presigned-url` dan `PUT` biner, lalu menyisipkan `<img>` ke editor. Gambar yang dipilih dalam mode edit dapat diubah ukurannya antara 25%–100% dengan langkah ±15% (`ImageResizeControls`). |
| **FR-009** | **Clipboard Actions** | Mode buat menyediakan aksi `Salin`, `Potong`, dan `Paste` teks melalui `expo-clipboard`. Mode detail menyediakan aksi `Salin` saat ada teks yang dipilih. |
| **FR-010** | **Tanya AI** | Tombol `Tanya AI` / `Tanya AI yang dipilih` membuka `AiBottomSheet`. Hook `useAiGeneration` mengirim `POST /ai/generate` dengan prompt dan konteks teks/gambar catatan (maksimal 20.000 karakter). Jawaban dapat disalin (`Salin`) atau disisipkan ke editor (`Terapkan`) saat dalam mode buat/edit. |
| **FR-011** | **Search Notes** | Pencarian catatan tersedia pada tab `Cari` (`src/app/(tabs)/search/index.tsx`) menggunakan data dari `useNotes()`. Detail mekanisme pencarian didokumentasikan pada [PRD-SEARCH-001](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/docs/prd/search/PRD-SEARCH-001-search.md). |

---

## 6. User Flow

### Alur Membuat Catatan
1. Dari daftar catatan (`/(tabs)/home`), pengguna menekan tombol FAB (`+`).
2. Aplikasi membuka `/home/create` dan menginisialisasi `RichEditor`.
3. Pengguna mengisi judul catatan dan menulis isi catatan (opsional: memformat teks, melampirkan foto, atau menggunakan `Tanya AI`).
4. Pengguna menekan tombol **Simpan**.
5. Sistem memvalidasi bahwa tidak ada foto yang sedang diunggah, judul tidak kosong, dan `accessToken` tersedia.
6. Sistem mengirim `POST /notes` dengan `{ title: title.trim(), content }`.
7. Setelah berhasil, aplikasi kembali ke layar sebelumnya (`router.back()`) dan daftar catatan otomatis memuat ulang data saat fokus kembali.

### Alur Melihat & Mengedit Catatan
1. Pengguna menekan salah satu `NoteCard` di halaman utama (atau hasil pencarian).
2. Aplikasi membuka `/home/[id]`, menampilkan indikator loading, lalu merender judul, tanggal pembaruan, dan konten HTML dalam mode baca.
3. Pengguna menekan tombol **Edit** di pojok kanan atas.
4. Tampilan berubah ke mode edit dengan `TextInput` judul, `RichEditor` berisi draft konten, serta toolbar pemformatan.
5. Setelah melakukan perubahan, pengguna menekan **Simpan** (atau **Batal** untuk membatalkan).
6. Sistem memvalidasi judul dan mengirim `PUT /notes/{id}`.
7. Setelah berhasil, `savedNote` diperbarui dan tampilan kembali ke mode baca.

### Alur Menghapus Catatan
1. Pada `HomeScreen`, pengguna menekan tombol ikon tempat sampah pada `NoteCard`.
2. Sistem menampilkan dialog konfirmasi: `"Hapus catatan?"` dengan tombol `Batal` dan `Hapus`.
3. Jika pengguna memilih `Hapus`, aplikasi mengirim `DELETE /notes/{id}` sambil menampilkan `ActivityIndicator` pada kartu tersebut.
4. Setelah berhasil, daftar catatan diperbarui dengan memanggil `refresh()`.

---

## 7. UI/UX Requirements

- **Home Screen**: Menampilkan `HomeHeader` (logo + tombol profil), label tanggal hari ini (`id-ID`, huruf kapital), daftar `NoteCard` (judul maks 2 baris, *excerpt* plain text maks 2 baris, gambar pertama jika ada, tanggal `updated_at`, tombol hapus), dan `FabButton`.
- **Create Screen**: Header dengan tombol `Kembali`, judul `'Catatan Baru'`, dan tombol `Simpan` (berubah menjadi `'Menyimpan...'` saat proses simpan). Dilengkapi baris metadata `'Dibuat: <tanggal>'`, `selectionBarWrap` (Salin/Potong/Paste/Resize Gambar/Tanya AI), dan `RichToolbar` + jumlah kata + Undo/Redo.
- **Detail Screen**: Top bar dengan tombol kembali, judul `'Catatan Harian'`, serta tombol `Edit` (mode baca) atau `Batal` & `Simpan` (mode edit).
- **Empty State (Home)**: Menampilkan `'Belum ada catatan'` dan `'Buat catatan pertamamu sekarang.'` ketika `!isLoading && !error && cards.length === 0`.

---

## 8. Business Rules

- **BR-NOTE-001**: Panjang judul catatan dibatasi maksimal 255 karakter (`maxLength={255}` pada `TextInput`).
- **BR-NOTE-002**: Daftar catatan di-fetch dengan batas `limit=100` (`GET /notes?limit=100`).
- **BR-NOTE-003**: Kategori pada `NoteCard` di `HomeScreen` saat ini selalu bernilai statis `'Pribadi'`.
- **BR-NOTE-004**: Foto yang diunggah harus berformat `image/jpeg`, `image/png`, atau `image/webp` dengan ukuran `> 0` dan `<= 5 MiB`.
- **BR-NOTE-005**: Catatan tidak dapat disimpan selama proses unggah foto (`isUploading`) masih berlangsung.
- **BR-NOTE-006**: Prompt yang dikirim ke endpoint `/ai/generate` dibatasi hingga 20.000 karakter (termasuk instruksi sistem dan konteks catatan).

---

## 9. Validation & Error Handling

| Kondisi | Pesan / Perilaku |
| :--- | :--- |
| Judul kosong saat menyimpan (Create / Edit) | Menampilkan `'Judul catatan wajib diisi.'` tanpa mengirim request. |
| Foto masih diunggah saat menekan Simpan (Create) | Menampilkan `'Tunggu hingga foto selesai diunggah sebelum menyimpan.'`. |
| Tombol Simpan saat foto masih diunggah (Edit) | Tombol `Simpan` dalam kondisi `disabled={isSaving || isUploading}`. |
| `accessToken` tidak tersedia saat simpan/hapus | Menampilkan `'Sesi login tidak ditemukan. Silakan masuk kembali.'`. |
| Parameter `id` pada detail bukan integer positif | `useNote` langsung mengembalikan error `'ID catatan tidak valid.'` tanpa memanggil API. |
| Gagal memuat daftar catatan (`HomeScreen`) | Menampilkan pesan error API dan tombol `'Coba lagi'` untuk memanggil `refresh()`. |
| Gagal menghapus catatan | Menampilkan `Alert.alert('Gagal menghapus catatan', ...)` (kecuali status `401` yang ditangani `unauthorizedHandler`). |
| Gagal unggah foto / format / ukuran tidak sesuai | Menampilkan pesan error spesifik dari `uploadNoteImage` atau `useNoteImagePicker`. |

---

## 10. Acceptance Criteria

- [ ] `HomeScreen` memuat daftar catatan dari `GET /notes?limit=100` setiap kali layar mendapat fokus.
- [ ] Loading state, empty state, dan error state (dengan tombol `Coba lagi`) tampil sesuai kondisi data.
- [ ] Pengguna dapat membuat catatan baru melalui `/home/create` dengan judul wajib diisi dan konten opsional.
- [ ] Pengguna dapat membuka detail catatan `/home/[id]`, melihat konten HTML yang dirender, dan beralih ke mode edit.
- [ ] Pengguna dapat memperbarui judul dan konten catatan melalui `PUT /notes/{id}` serta membatalkan edit tanpa menyimpan.
- [ ] Pengguna dapat menghapus catatan dari `HomeScreen` setelah melalui dialog konfirmasi `Alert.alert`.
- [ ] Gambar pada catatan mendukung unggah dari kamera/galeri, resize (25%–100%), dan refresh URL gambar saat dimuat.
- [ ] Fitur `Tanya AI` dapat menghasilkan jawaban dari konteks catatan dan menyisipkannya ke editor saat mode buat/edit.

---

## 11. Dependencies

- `expo-router`: Navigasi antar halaman (`HomeScreen`, `CreateNoteScreen`, `NoteDetailScreen`) dan `useFocusEffect`.
- `react-native-pell-rich-editor`: Editor *rich text* berbasis HTML.
- `react-native-render-html`: Renderer HTML untuk mode baca pada detail catatan.
- `expo-image-picker`: Pengambilan gambar dari kamera dan galeri.
- `expo-file-system/legacy`: Pembacaan ukuran file dan unggah biner pada platform native.
- `expo-clipboard`: Operasi salin, potong, dan tempel teks.
- `@ronradtke/react-native-markdown-display`: Rendering output jawaban AI pada `AiBottomSheet`.
- Backend API endpoints: `GET /notes`, `GET /notes/{id}`, `POST /notes`, `PUT /notes/{id}`, `DELETE /notes/{id}`, `POST /uploads/presigned-url`, `POST /uploads/presigned-download-url`, `POST /ai/generate`.

---

## 12. Implementation Notes

- Operasi **Create** dan **Update** mengirim konten HTML mentah dari `RichEditor`, sedangkan **Read List** dan **Search** mengonversi HTML menjadi plain text menggunakan `htmlToPlainText`.
- Terdapat komponen `FilterChips`, `DateSummary`, dan `notes-data.ts` di folder `src/components/feature/home/`, namun pada `HomeScreen` aktual hanya tipe `Note` dari `notes-data.ts` yang digunakan; `FilterChips` dan `DateSummary` tidak dirender di `HomeScreen`.
- Pada `CreateNoteScreen` dan `NoteDetailScreen`, pemilihan teks dan gambar di dalam `RichEditor` berkomunikasi ke React Native melalui `editorSelectionScript` dan callback `onMessage` (`APP_CONTENT_HEIGHT` dan `APP_SELECTION_CHANGE`).
