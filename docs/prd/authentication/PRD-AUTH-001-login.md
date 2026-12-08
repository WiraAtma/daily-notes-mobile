# PRD-AUTH-001: Authentication / Login

## 1. Feature Information

| Atribut | Detail |
| :--- | :--- |
| **Document ID** | PRD-AUTH-001 |
| **Feature Name** | Authentication / Login |
| **Platform** | Mobile & Web (React Native / Expo Router) |
| **Status** | Implemented |
| **Source Files** | [login.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/login.tsx), [auth-screen.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/components/feature/auth/auth-screen.tsx), [auth-provider.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/providers/auth-provider.tsx), [auth.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/auth.ts), [api.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/api.ts), [_layout.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/_layout.tsx) |

---

## 2. Overview

Fitur Authentication / Login memungkinkan pengguna masuk ke aplikasi Daily Notes menggunakan email dan password. Sistem autentikasi menggunakan token JWT (*Bearer token*) yang diperoleh dari backend API pada endpoint `/auth/login`, disimpan secara aman di perangkat menggunakan `expo-secure-store`, serta dikelola secara global melalui `AuthProvider` dan hook `useAuth`.

Aplikasi juga memeriksa validitas sesi saat pertama kali dibuka dan saat menerima respons `401 Unauthorized` dari API, lalu mengarahkan pengguna secara otomatis ke halaman `/login` atau `/(tabs)/home` sesuai status autentikasi.

---

## 3. Objectives

- Menyediakan mekanisme masuk yang aman menggunakan kredensial email dan password.
- Menjaga sesi pengguna tetap persisten antar-sesi aplikasi menggunakan penyimpanan terenkripsi (`expo-secure-store`).
- Melindungi seluruh rute aplikasi yang membutuhkan autentikasi dengan pengalihan (*redirect*) otomatis ke `/login`.
- Mendeteksi token kedaluwarsa (*expired*) baik di sisi klien maupun saat menerima status HTTP `401` dari server.

---

## 4. User Stories

- **US-AUTH-001**: Sebagai pengguna terdaftar, saya ingin masuk menggunakan email dan password agar dapat mengakses daftar catatan harian saya.
- **US-AUTH-002**: Sebagai pengguna, saya ingin sesi login saya tetap tersimpan ketika membuka kembali aplikasi selama token masih berlaku.
- **US-AUTH-003**: Sebagai pengguna, saya ingin mendapatkan pesan kesalahan yang jelas apabila email/password salah, format tidak valid, atau sesi login telah berakhir.

---

## 5. Functional Requirements

| ID | Requirement | Deskripsi Implementasi Aktual |
| :--- | :--- | :--- |
| **FR-001** | **Tampilan Form Login** | Rute `/login` merender komponen `AuthScreen` dengan `mode="login"` yang menampilkan input `Email`, input `Password` (`secureTextEntry`), tombol `Masuk`, dan tautan navigasi ke `/register`. |
| **FR-002** | **Validasi Input Sisi Klien** | Sebelum mengirim request ke API, sistem memvalidasi bahwa `email.trim()` dan `password` tidak kosong, serta panjang `password` minimal 8 karakter. |
| **FR-003** | **Integrasi API Login** | Saat form valid, `signIn(email.trim(), password)` memanggil `signInWithEmailPassword` yang mengirim request `POST /auth/login` dengan body JSON `{ email, password }`. |
| **FR-004** | **Penyimpanan Token Sesi** | Setelah respons `AuthResponse` diterima, `access_token` disimpan ke `expo-secure-store` dengan key `daily-notes-access-token` dan state `accessToken` pada `AuthProvider` diperbarui. |
| **FR-005** | **Loading State** | Selama proses submit berlangsung, state `isSubmitting` aktif: tombol `Masuk` dinonaktifkan (`disabled`) dan menampilkan `ActivityIndicator`. Saat aplikasi melakukan inisialisasi token awal (`isLoading`), `AppNavigator` menampilkan indikator loading layar penuh. |
| **FR-006** | **Pemulihan Sesi Awal** | Saat aplikasi dimuat, `AuthProvider` membaca token dari `SecureStore`. Jika token memiliki klaim JWT `exp` yang sudah melewati waktu saat ini (`payload.exp * 1000 <= Date.now()`), token dihapus dan pesan sesi berakhir ditampilkan. |
| **FR-007** | **Redirect Otomatis** | `AppNavigator` memantau `accessToken`, `isLoading`, dan `segments`. Jika `!accessToken` dan pengguna tidak berada di rute auth (`/login` atau `/register`), sistem mengarahkan ke `/login`. Jika `accessToken` tersedia dan pengguna berada di rute auth atau entry route (`/` atau `index`), sistem mengarahkan ke `/(tabs)/home`. |
| **FR-008** | **Penanganan Sesi Kedaluwarsa (401)** | Jika `apiRequest` menerima status HTTP `401` pada request yang menyertakan `token`, `unauthorizedHandler` (`expireSession`) dipanggil untuk menghapus token dari `SecureStore`, mengosongkan `accessToken`, dan menampilkan pesan `'Sesi login telah berakhir. Silakan masuk kembali.'`. |
| **FR-009** | **Navigasi ke Registrasi** | Pada layar login, tersedia tautan `'Belum punya akun? Daftar'` yang mengarahkan pengguna ke `/register` menggunakan `router.replace('/register')`. |

---

## 6. User Flow

### Alur Login Normal
1. Pengguna membuka aplikasi; `AuthProvider` membaca token dari `SecureStore` sambil menampilkan `ActivityIndicator`.
2. Karena tidak ada token tersimpan, `AppNavigator` mengarahkan pengguna ke `/login`.
3. Pengguna mengisi field **Email** dan **Password** (minimal 8 karakter).
4. Pengguna menekan tombol **Masuk** (atau menekan tombol *done* pada keyboard).
5. Sistem membersihkan error sebelumnya dan menjalankan validasi lokal.
6. Jika valid, tombol berubah ke state loading (`isSubmitting = true`) dan aplikasi mengirim `POST /auth/login`.
7. Backend mengembalikan `AuthResponse` (`access_token`, `token_type`, `expires_in`, `user`).
8. Aplikasi menyimpan `access_token` ke `SecureStore` dan memperbarui `accessToken` di `AuthProvider`.
9. `AppNavigator` mendeteksi `accessToken` aktif pada rute `/login` dan melakukan redirect ke `/(tabs)/home`.

### Alur Sesi Kedaluwarsa
1. Saat aplikasi dibuka dengan token kedaluwarsa (berdasarkan payload JWT `exp`) atau saat API mengembalikan HTTP `401`, `AuthProvider` menghapus token dari `SecureStore`.
2. `accessToken` diatur menjadi `null` dan `error` diisi `'Sesi login telah berakhir. Silakan masuk kembali.'`.
3. `AppNavigator` mengarahkan pengguna ke `/login`, dan pesan error ditampilkan di layar login.

---

## 7. UI/UX Requirements

- **Branding & Header**: Menampilkan logo `DailyNotesIcon` dan teks `DAILY NOTES`, diikuti ikon hero, judul `'Selamat datang kembali'`, dan subjudul `'Masuk untuk melanjutkan ke catatan harianmu.'`.
- **Input Fields**:
  - `Email`: `keyboardType="email-address"`, `autoCapitalize="none"`, `autoCorrect={false}`, `textContentType="emailAddress"`, `accessibilityLabel="Email"`.
  - `Password`: `secureTextEntry`, `autoCapitalize="none"`, `placeholder="Password (minimal 8 karakter)"`, `textContentType="password"`, `accessibilityLabel="Password"`.
- **Keyboard Handling**: Menggunakan `KeyboardAvoidingView` (`padding` pada iOS, `height` pada Android) di dalam `ScrollView` dengan `keyboardShouldPersistTaps="handled"` dan `automaticallyAdjustKeyboardInsets`.
- **Error Feedback**: Pesan error ditampilkan di atas tombol submit dengan warna `#B42318` dan `accessibilityRole="alert"`.
- **Footer**: Menampilkan teks `'Catatanmu tersimpan dengan aman di Daily Notes.'`.

---

## 8. Business Rules

- **BR-AUTH-001**: Nilai `email` dikirim ke API dalam kondisi sudah di-trim (`email.trim()`), sedangkan `password` dikirim apa adanya tanpa di-trim.
- **BR-AUTH-002**: Panjang password minimum yang diizinkan oleh validasi klien adalah 8 karakter.
- **BR-AUTH-003**: Base URL API diambil dari `EXPO_PUBLIC_API_URL`, dengan fallback `http://10.0.2.2:8000` untuk Android dan `http://127.0.0.1:8000` untuk platform lain.
- **BR-AUTH-004**: Data `user` yang dikembalikan oleh `AuthResponse` saat ini tidak disimpan ke state global `AuthProvider`; hanya `access_token` yang disimpan dan dikelola.

---

## 9. Validation & Error Handling

| Kondisi | Pesan / Perilaku |
| :--- | :--- |
| Email kosong (setelah trim) atau password kosong | Menampilkan `'Email dan password wajib diisi.'` tanpa memanggil API. |
| Panjang password `< 8` karakter | Menampilkan `'Password minimal 8 karakter.'` tanpa memanggil API. |
| Respons API gagal dengan field `detail` bertipe `string` | Menampilkan isi `body.detail` melalui `ApiError`. |
| Respons API gagal dengan field `detail` berupa array (validasi) | Menampilkan `body.detail[0].msg` melalui `ApiError`. |
| Respons API gagal tanpa pesan `detail` yang dikenali | Menampilkan `'Permintaan gagal (<status>).'`. |
| Error non-`Error` saat request atau baca storage | Menampilkan fallback `'Terjadi kesalahan. Silakan coba lagi.'` dari `getErrorMessage`. |
| Token JWT kedaluwarsa saat startup atau HTTP `401` | Token dihapus dan menampilkan `'Sesi login telah berakhir. Silakan masuk kembali.'`. |

---

## 10. Acceptance Criteria

- [ ] Pengguna yang belum terautentikasi otomatis diarahkan ke `/login`.
- [ ] Form login menolak email kosong, password kosong, atau password kurang dari 8 karakter dengan pesan error yang sesuai.
- [ ] Request `POST /auth/login` dikirim dengan header `Content-Type: application/json` dan body `{ email, password }`.
- [ ] Saat login berhasil, `access_token` tersimpan di `expo-secure-store` dengan key `daily-notes-access-token`.
- [ ] Selama proses login berlangsung, tombol `Masuk` nonaktif dan menampilkan `ActivityIndicator`.
- [ ] Setelah login berhasil, pengguna otomatis diarahkan ke `/(tabs)/home`.
- [ ] Jika token kedaluwarsa saat startup atau API mengembalikan `401`, token dihapus dan pengguna diarahkan kembali ke `/login` dengan pesan sesi berakhir.

---

## 11. Dependencies

- `expo-router`: Navigasi dan pengalihan rute (`router.replace`, `useSegments`).
- `expo-secure-store`: Penyimpanan token akses yang persisten.
- `react-native-safe-area-context`: Penyesuaian area aman layar (`SafeAreaView`).
- Backend API endpoint: `POST /auth/login`.

---

## 12. Implementation Notes

- Komponen `AuthScreen` (`src/components/feature/auth/auth-screen.tsx`) bersifat *shared* antara mode `login` (`/login`) dan `register` (`/register`). Mode `register` menambahkan field `Nama` dan `Konfirmasi password` serta memanggil `POST /auth/register`.
- Proses `signOut()` tersedia pada `AuthProvider` dan dipanggil dari layar profil (`src/app/profile.tsx`), yang menghapus token dari `SecureStore` dan mereset `accessToken` menjadi `null`.
- Fungsi `isTokenExpired` pada `auth-provider.tsx` bergantung pada `atob`; jika `atob` tidak tersedia di runtime tertentu, pemeriksaan client-side mengembalikan `false` dan mengandalkan validasi HTTP `401` dari server.
