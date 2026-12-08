# PRD-SEARCH-001: Search

## 1. Feature Information

| Atribut | Detail |
| :--- | :--- |
| **Document ID** | PRD-SEARCH-001 |
| **Feature Name** | Search Notes |
| **Platform** | Mobile & Web (React Native / Expo Router) |
| **Status** | Implemented (Local Client-Side Search) |
| **Source Files** | [search/index.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/(tabs)/search/index.tsx), [use-notes.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-notes.ts), [notes.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/notes.ts), [app-tabs.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/components/navigator/app-tabs.tsx) |

---

## 2. Overview

Fitur Search memungkinkan pengguna mencari catatan berdasarkan kata kunci pada judul atau isi catatan melalui tab `Cari` (`/(tabs)/search`).

Berdasarkan hasil analisis source code, pencarian dilakukan **secara lokal di sisi klien (*client-side filtering*)** terhadap daftar catatan yang dimuat oleh hook `useNotes()` (`GET /notes?limit=100`), bukan melalui endpoint API pencarian khusus. Kata kunci pencarian disimpan pada parameter URL (`q`) menggunakan `useLocalSearchParams` dan `router.setParams`.

---

## 3. Objectives

- Memungkinkan pengguna menemukan catatan secara cepat berdasarkan kata kunci pada judul atau isi catatan.
- Menampilkan sorotan (*highlight*) kata kunci yang cocok pada judul dan cuplikan isi catatan.
- Menyediakan pengurutan hasil pencarian (Terbaru / Terlama) serta pintasan tag pencarian populer.

---

## 4. User Stories

- **US-SEARCH-001**: Sebagai pengguna, saya ingin mengetik kata kunci di kolom pencarian dan langsung melihat daftar catatan yang cocok.
- **US-SEARCH-002**: Sebagai pengguna, saya ingin kata kunci yang saya cari disorot pada judul dan cuplikan teks agar mudah dikenali.
- **US-SEARCH-003**: Sebagai pengguna, saya ingin mengurutkan hasil pencarian berdasarkan catatan terbaru atau terlama.
- **US-SEARCH-004**: Sebagai pengguna, saya ingin menekan tag populer seperti `#desain` atau `#rapat` untuk mengisi kolom pencarian dengan cepat.

---

## 5. Functional Requirements

| ID | Requirement | Deskripsi Implementasi Aktual |
| :--- | :--- | :--- |
| **FR-001** | **Sumber Data Pencarian** | `SearchScreen` menggunakan hook `useNotes()` yang mengambil daftar catatan dari `GET /notes?limit=100` setiap kali tab mendapat fokus. |
| **FR-002** | **Search Input & Query Parameter** | `TextInput` membaca nilai dari URL param `q` (`useLocalSearchParams<{ q?: string }>()`) dan memperbaruinya secara langsung saat mengetik melalui `router.setParams({ q: nextQuery || undefined })`. |
| **FR-003** | **Tombol Clear & Fokus** | Ketika `query.length > 0`, tombol hapus (`Hapus kata kunci pencarian`) muncul untuk mengosongkan query (`updateQuery('')`). Menekan ikon search di header memfokuskan `TextInput` (`inputRef.current?.focus()`). |
| **FR-004** | **Pencarian Lokal (Client-Side Filtering)** | Konten HTML setiap catatan dikonversi menjadi plain text menggunakan `htmlToPlainText(note.content)`. Pencarian mencocokkan `trimmedQuery.toLowerCase()` secara *case-insensitive substring* (`.includes()`) terhadap `note.title` atau `plainContent`. Jika query kosong, seluruh catatan ditampilkan. |
| **FR-005** | **Tanpa Debounce** | Filtering dijalankan secara sinkron di dalam `useMemo` setiap kali `query`, `notes`, atau `sortOrder` berubah tanpa mekanisme *debounce*. |
| **FR-006** | **Pengurutan Hasil (Sorting)** | Pengguna dapat menekan tombol urutan (`Terbaru` / `Terlama`) untuk mengubah state `sortOrder` (`'newest'` \| `'oldest'`) berdasarkan `new Date(note.updated_at).getTime()`. Default adalah `'newest'`. |
| **FR-007** | **Highlight & Excerpt** | Kata kunci yang cocok disorot dengan warna latar `#DBE5FF` dan teks `#1D4ED8` pada `cardTitle` dan `cardExcerpt` (maks 2 baris). Fungsi `buildExcerpt` memotong awal teks jika posisi kecocokan berada di indeks `> 40`. |
| **FR-008** | **Ekstraksi Tag Kartu** | `extractTagLabel` mengambil `#tag` pertama yang ditemukan pada `plainContent` dan mengkapitalkan huruf pertamanya; jika tidak ada tag, menampilkan label default `'Pribadi'`. |
| **FR-009** | **Navigasi ke Detail Catatan** | Menekan kartu hasil pencarian mengarahkan pengguna ke `/home/[id]` dengan parameter `id: String(note.id)`. |
| **FR-010** | **Tag Sering Dicari & Tips** | Menampilkan chip statis `FREQUENT_TAGS` (`#desain`, `#wireframe`, `#belanja`, `#rapat`) dan tautan `#kampus` di kartu tips yang saat ditekan mengisi query pencarian (`updateQuery(tag)`). |
| **FR-011** | **Navigasi Header ke Home** | Menekan ikon menu di pojok kiri header memanggil `router.push('/home')`. |

---

## 6. User Flow

1. Pengguna membuka tab **Cari** pada navigasi bawah (`/(tabs)/search`).
2. `useNotes()` memuat daftar catatan dari API (menampilkan `ActivityIndicator` jika `isLoading && notes.length === 0`).
3. Secara default (query kosong), layar menampilkan seluruh catatan yang dimuat, diurutkan dari yang terbaru (`Terbaru`).
4. Pengguna mengetik kata kunci di kolom `"Cari judul atau isi catatan..."` atau menekan salah satu chip di bagian **Sering Dicari**.
5. Parameter `q` diperbarui dan `useMemo` langsung memfilter catatan yang judul atau plain text isinya mengandung kata kunci tersebut.
6. Layar memperbarui jumlah hasil (`"Ditemukan X catatan dengan kata kunci “...”"`), menyorot kata kunci yang cocok, dan menampilkan kartu hasil.
7. Pengguna dapat menekan tombol **Terbaru / Terlama** untuk membalik urutan, menekan tombol `X` untuk menghapus kata kunci, atau menekan kartu catatan untuk membuka `/home/[id]`.

---

## 7. UI/UX Requirements

- **Header**: Menampilkan ikon menu (`menu`), judul `'Daily Notes'`, dan ikon search (`search`) yang memfokuskan input.
- **Title Row**: Judul `'Pencarian'` di kiri dan chip statis `'Semua Buku Catatan'` di kanan.
- **Search Bar**: Latar `#EEF2FF`, border `#D5DDF5`, placeholder `'Cari judul atau isi catatan...'`, `returnKeyType="search"`, `autoCapitalize="none"`, `autoCorrect={false}`.
- **Result Info Row**: Menampilkan jumlah catatan yang ditemukan beserta kata kunci (jika ada) dan tombol toggle urutan (`Terbaru` / `Terlama`).
- **Kartu Hasil**: Menampilkan judul (maks 2 baris), cuplikan isi (maks 2 baris), waktu/tanggal pembaruan (`Hari ini, HH:mm` dengan titik biru indikator jika hari ini, atau format tanggal `id-ID`), dan badge tag.
- **Section Tambahan**: Bagian `'Sering Dicari'` berisi 4 chip tag dan kartu `'Tips Pencarian Cepat'`.

---

## 8. Business Rules

- **BR-SEARCH-001**: Pencarian mengabaikan spasi di awal/akhir kata kunci (`query.trim()`) dan bersifat *case-insensitive*.
- **BR-SEARCH-002**: Pencarian hanya memeriksa teks polos (*plain text*) hasil konversi `htmlToPlainText` (tag HTML seperti `<b>`, `<p>`, `<img>` tidak ikut dicocokkan).
- **BR-SEARCH-003**: Cakupan pencarian terbatas pada maksimal 100 catatan yang diambil oleh `listNotes` (`/notes?limit=100`).

---

## 9. Validation & Error Handling

| Kondisi | Pesan / Perilaku |
| :--- | :--- |
| Loading awal (`isLoading && notes.length === 0`) | Menampilkan `ActivityIndicator` berwarna `#2563EB`. |
| Gagal memuat daftar catatan (`error` truthy) | Menampilkan pesan error dari `useNotes()` berwarna `#B42318` dan tombol `'Coba lagi'` yang memanggil `refresh()`. |
| Tidak ada catatan yang cocok dengan kata kunci | Menampilkan kartu empty state: `'Tidak ada catatan yang cocok'` dan `'Coba gunakan kata kunci lain selain “<trimmedQuery>”.'`. |
| Pengguna belum memiliki catatan sama sekali (`trimmedQuery` kosong) | Menampilkan kartu empty state: `'Belum ada catatan'` dan `'Buat catatan baru untuk mulai mencari.'`. |

---

## 10. Acceptance Criteria

- [ ] Tab `Cari` memuat daftar catatan melalui `useNotes()` saat layar mendapat fokus.
- [ ] Mengetik di kolom pencarian langsung memfilter catatan berdasarkan judul dan plain text isi catatan secara *case-insensitive*.
- [ ] Kata kunci pencarian tersimpan pada query parameter `q` dan dapat dihapus dengan tombol clear (`X`).
- [ ] Kata kunci yang cocok disorot pada judul dan cuplikan isi kartu hasil.
- [ ] Tombol pengurutan dapat mengganti urutan hasil antara `Terbaru` dan `Terlama`.
- [ ] Menekan chip tag di `Sering Dicari` atau `#kampus` di kartu tips mengisi kolom pencarian dan memfilter hasil.
- [ ] Empty state dan error state (dengan tombol `Coba lagi`) tampil sesuai kondisi.
- [ ] Menekan kartu hasil pencarian membuka halaman detail `/home/[id]`.

---

## 11. Dependencies

- `expo-router`: `router.setParams`, `router.push`, `useLocalSearchParams`.
- `useNotes` (`src/hooks/use-notes.ts`): Pengambilan daftar catatan dari API.
- `htmlToPlainText` (`src/services/notes.ts`): Konversi konten HTML ke teks polos sebelum pencarian.
- `ThemedView` (`src/components/themed-view.tsx`) & `SafeAreaView`.

---

## 12. Implementation Notes

- Karena state query disimpan di URL params (`router.setParams`), perubahan teks di `TextInput` langsung memicu re-render dengan nilai `q` terbaru tanpa local state terpisah.
- Pada kartu `'Tips Pencarian Cepat'`, terdapat kalimat yang menyebut pencarian dengan rentang tanggal; berdasarkan inspeksi kode `filteredNotes` di `src/app/(tabs)/search/index.tsx`, tidak ada parser atau filter tanggal yang aktif.
