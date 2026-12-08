# PRD-SETTING-001: Settings

## 1. Feature Information

| Atribut | Detail |
| :--- | :--- |
| **Document ID** | PRD-SETTING-001 |
| **Feature Name** | Settings (Reminder, Notifications, Photo/Camera Permissions) |
| **Platform** | Mobile & Web (React Native / Expo Router) |
| **Status** | Partially Implemented (UI Reminder tersedia sebagai state lokal; integrasi Expo Notifications belum tersedia; izin Kamera & Galeri sudah diimplementasikan pada hook image picker) |
| **Source Files** | [settings/index.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/(tabs)/settings/index.tsx), [use-note-image-picker.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-note-image-picker.ts), [app.json](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/app.json) |

---

## 2. Overview

Fitur Settings menyediakan pengaturan sederhana pada tab `Pengaturan` (`/(tabs)/settings`) dengan cakupan inti meliputi **Reminder / Pengingat**, **Notifications / Notifikasi**, serta **Permissions / Perizinan** untuk akses foto/galeri dan kamera.

Berdasarkan analisis source code:
- **Sudah tersedia**: UI toggle `Pengingat Harian` (state lokal sementara), tampilan statis `Waktu Pengingat` (`20:00 WIB`), konfigurasi plugin perizinan `expo-image-picker` di `app.json`, serta request izin kamera & galeri aktual di dalam `useNoteImagePicker`.
- **Belum tersedia / Masih rencana**: Persistensi status pengingat ke storage, *time picker* untuk mengubah waktu pengingat (`TODO` di kode), integrasi `expo-notifications` untuk penjadwalan & izin notifikasi lokal, serta panel kontrol status perizinan kamera/galeri di dalam layar Settings.

---

## 3. Objectives

- Memberikan pengguna kontrol sederhana untuk mengaktifkan atau menonaktifkan pengingat harian penulisan catatan.
- Mendukung konfigurasi notifikasi lokal dan perizinan notifikasi sesuai rencana pengembangan.
- Memastikan perizinan akses kamera dan galeri foto berjalan aman dan transparan saat melampirkan gambar ke catatan.

---

## 4. User Stories

- **US-SETTING-001**: Sebagai pengguna, saya ingin mengaktifkan atau menonaktifkan pengingat harian agar saya tidak lupa menulis catatan.
- **US-SETTING-002**: Sebagai pengguna, saya ingin mengatur notifikasi lokal pengingat tanpa memerlukan koneksi internet.
- **US-SETTING-003**: Sebagai pengguna, saya ingin memberikan atau menolak izin akses kamera dan galeri foto dengan pesan yang jelas ketika melampirkan foto pada catatan.

---

## 5. Functional Requirements

| ID | Requirement | Status di Codebase | Deskripsi |
| :--- | :--- | :--- | :--- |
| **FR-001** | **Toggle Pengingat Harian** | Implemented (UI & Local State) | `SettingsScreen` menyediakan komponen `Switch` pada baris `'Pengingat Harian'` yang mengubah state lokal `reminderOn` (nilai awal `true`). |
| **FR-002** | **Waktu Pengingat** | Planned / TODO | Baris `'Waktu Pengingat'` menampilkan pill statis `'20:00 WIB'`. Handler `onPress` masih berisi komentar `// TODO: buka time picker untuk mengatur waktu pengingat`. |
| **FR-003** | **Persistensi & Penjadwalan Pengingat** | Belum Tersedia | Perubahan `reminderOn` belum disimpan ke penyimpanan lokal dan belum memicu penjadwalan atau pembatalan alarm pengingat. |
| **FR-004** | **Notifikasi Lokal (Expo Notifications)** | Belum Tersedia | UI menampilkan catatan `'Menggunakan Expo Notifications lokal tanpa koneksi internet.'` dan label `'Lokal'`, namun package `expo-notifications`, request izin notifikasi, serta mekanisme penjadwalan notifikasi belum terpasang atau diimplementasikan. |
| **FR-005** | **Izin Akses Kamera** | Implemented (via Image Picker) | Dikonfigurasi di `app.json` (`cameraPermission`). Saat pengguna memilih `'Kamera'` pada `useNoteImagePicker`, aplikasi memanggil `ImagePicker.requestCameraPermissionsAsync()`. Jika ditolak (`!permission.granted`), proses dibatalkan dengan pesan `'Izin kamera diperlukan untuk mengambil foto.'`. |
| **FR-006** | **Izin Akses Foto / Galeri** | Implemented (via Image Picker) | Dikonfigurasi di `app.json` (`photosPermission`). Saat pengguna memilih `'Galeri'` (atau otomatis pada platform `web`), aplikasi memanggil `ImagePicker.requestMediaLibraryPermissionsAsync()`. Jika ditolak (`!permission.granted`), proses dibatalkan dengan pesan `'Izin galeri diperlukan untuk memilih foto.'`. |
| **FR-007** | **Tampilan Status Perizinan di Layar Settings** | Belum Tersedia | Layar `SettingsScreen` saat ini belum memiliki baris atau kontrol khusus untuk memeriksa maupun mengubah status izin kamera dan galeri. |

---

## 6. User Flow

### Alur Mengubah Pengingat di Layar Settings (Kondisi Aktual)
1. Pengguna membuka tab **Pengaturan** (`/(tabs)/settings`).
2. Pada bagian **NOTIFIKASI & PENGINGAT**, pengguna melihat baris **Pengingat Harian** dengan `Switch` dalam posisi aktif (`true`).
3. Pengguna menekan `Switch` untuk mengubah nilai `reminderOn` antara `true` dan `false`.
4. Jika pengguna menekan baris **Waktu Pengingat** (`20:00 WIB`), saat ini belum ada aksi yang berjalan (*placeholder TODO*).

### Alur Perizinan Kamera & Galeri (Kondisi Aktual saat Melampirkan Gambar)
1. Di halaman buat/edit catatan, pengguna menekan ikon gambar pada `RichToolbar` (`openImagePicker`).
2. Pada platform native (Android/iOS), muncul dialog `Alert.alert('Tambah Gambar', ...)` dengan pilihan **Kamera**, **Galeri**, dan **Batal**. (Pada Web, langsung memilih alur **Galeri**).
3. Aplikasi meminta izin sistem melalui `ImagePicker.requestCameraPermissionsAsync()` atau `ImagePicker.requestMediaLibraryPermissionsAsync()`.
4. Jika izin diberikan (`permission.granted === true`), aplikasi membuka kamera atau galeri untuk memilih gambar.
5. Jika izin ditolak, aplikasi menampilkan pesan error pada editor dan tidak membuka kamera/galeri.

---

## 7. UI/UX Requirements

- **Bagian Notifikasi & Pengingat (`settings/index.tsx`)**:
  - Header section `'NOTIFIKASI & PENGINGAT'` dengan label kanan `'Lokal'`.
  - Baris **Pengingat Harian**: Ikon `notifications`, judul `'Pengingat Harian'`, deskripsi `'Dapatkan notifikasi harian untuk menulis catatan'`, dan `Switch` (`trackColor` `#D5DAE6` / `#2F4BDB`).
  - Baris **Waktu Pengingat**: Ikon `time-outline`, judul `'Waktu Pengingat'`, deskripsi `'Jadwal harian alarm'`, dan pill `'20:00 WIB'` dengan ikon `chevron-forward`.
  - Catatan kaki di bawah card: ikon `shield-checkmark-outline` dan teks `'Menggunakan Expo Notifications lokal tanpa koneksi internet.'`.
- **Perizinan Kamera & Galeri**:
  - Pesan sistem izin pada `app.json`:
    - `cameraPermission`: `"Izinkan $(PRODUCT_NAME) mengakses kamera untuk mengambil foto catatan."`
    - `photosPermission`: `"Izinkan $(PRODUCT_NAME) mengakses galeri foto untuk melampirkan gambar catatan."`

---

## 8. Business Rules

- **BR-SETTING-001**: Pengaturan pengingat dirancang untuk berjalan secara lokal tanpa koneksi internet (sesuai label UI `'Lokal'`).
- **BR-SETTING-002**: Pada platform `web`, pemilihan gambar melalui `useNoteImagePicker` tidak menampilkan opsi Kamera dan langsung menggunakan alur Galeri (`pickImage('gallery')`).
- **BR-SETTING-003**: Akses ke kamera dan galeri hanya dapat dilanjutkan apabila `permission.granted` bernilai `true`.

---

## 9. Validation & Error Handling

| Kondisi | Pesan / Perilaku |
| :--- | :--- |
| Izin kamera ditolak oleh pengguna | Menampilkan error `'Izin kamera diperlukan untuk mengambil foto.'` melalui callback `onError`. |
| Izin galeri ditolak oleh pengguna | Menampilkan error `'Izin galeri diperlukan untuk memilih foto.'` melalui callback `onError`. |
| Menekan `Waktu Pengingat` di Settings | Tidak ada aksi atau pesan error (handler masih kosong / `TODO`). |
| Toggle `Pengingat Harian` | Mengubah state `reminderOn` di memori tanpa validasi atau error handling eksternal. |

---

## 10. Acceptance Criteria

- [x] Tab `Pengaturan` menampilkan bagian `NOTIFIKASI & PENGINGAT` dengan toggle `Pengingat Harian` dan baris `Waktu Pengingat`. *(Implemented)*
- [x] Konfigurasi izin `cameraPermission` dan `photosPermission` terpasang pada plugin `expo-image-picker` di `app.json`. *(Implemented)*
- [x] Permintaan izin kamera dan galeri berjalan melalui `useNoteImagePicker` dan menampilkan pesan error yang sesuai jika ditolak. *(Implemented)*
- [ ] Perubahan status `Pengingat Harian` tersimpan secara persisten dan mengatur jadwal notifikasi lokal. *(Belum diimplementasikan)*
- [ ] Menekan `Waktu Pengingat` membuka *time picker* untuk mengubah jadwal pengingat. *(Belum diimplementasikan)*
- [ ] Integrasi `expo-notifications` untuk izin dan pengiriman notifikasi lokal berfungsi sesuai status toggle. *(Belum diimplementasikan)*

---

## 11. Dependencies

- `expo-image-picker`: Permintaan izin kamera/galeri dan peluncuran kamera/galeri.
- `react-native` (`Switch`, `Alert`, `Platform`).
- `app.json`: Deklarasi plugin dan teks izin native untuk iOS/Android.
- *(Rencana)* `expo-notifications`: Belum terpasang di `package.json`, direferensikan pada teks UI `settings/index.tsx`.

---

## 12. Implementation Notes

- Di `src/app/(tabs)/settings/index.tsx`, state `reminderOn` menggunakan `useState(true)` sehingga akan kembali ke `true` setiap kali komponen di-mount ulang.
- Selain bagian `NOTIFIKASI & PENGINGAT`, file `settings/index.tsx` saat ini juga merender header statis (`menu` dan `search` tanpa `onPress`), section `PENYIMPANAN & PRIVASI` (nilai statis `noteCount = 4`), section `TENTANG APLIKASI` (`v1.0.0`), dan aksi `Hapus Semua Catatan Lokal` (`// TODO: panggil AsyncStorage.removeItem / clear di sini`).
- Perizinan kamera dan galeri saat ini berjalan secara *on-demand* di dalam `useNoteImagePicker` ketika pengguna melampirkan gambar di editor catatan, bukan dari halaman `SettingsScreen`.
