# PRD-PROFILE-001: Profile

## 1. Feature Information

| Atribut | Detail |
| :--- | :--- |
| **Document ID** | PRD-PROFILE-001 |
| **Feature Name** | Profile |
| **Platform** | Mobile & Web (React Native / Expo Router) |
| **Status** | Implemented |
| **Source Files** | [profile.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/profile.tsx), [use-profile.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/hooks/use-profile.ts), [profile.ts](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/profile.ts), [home-header.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/components/feature/home/home-header.tsx), [_layout.tsx](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/app/_layout.tsx), [api.ts (types)](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/types/api.ts), [api.ts (service)](file:///c:/Programming/Kuliah/mobile/daily-notes-mobile/src/services/api.ts) |

---

## 2. Overview

Fitur Profile menyediakan halaman profil pengguna (`/profile`) yang dapat diakses melalui ikon profil pada `HomeHeader`. Data profil pengguna diambil dari endpoint `GET /profile` melalui service `getProfile` dan dikelola menggunakan custom hook `useProfile`.

Informasi profil yang ditampilkan pada UI dibatasi hanya pada **Name** dan **Email** secara *read-only*, disertai *loading state*, *error handling* dengan tombol `Coba lagi`, serta tombol `Keluar` (*sign out*) untuk mengakhiri sesi pengguna.

---

## 3. Objectives

- Menyediakan halaman khusus bagi pengguna untuk melihat informasi dasar akun (**Name** dan **Email**).
- Mengelola pengambilan data profil dari endpoint `/profile` secara terstruktur melalui custom hook `useProfile`.
- Menangani *loading state* dan *error state* secara konsisten dengan pola hook lain di aplikasi (`useNotes`).
- Menyediakan aksi keluar (*sign out*) dari sesi aplikasi.

---

## 4. User Stories

- **US-PROFILE-001**: Sebagai pengguna yang sudah masuk, saya ingin membuka halaman Profil untuk melihat nama dan email akun saya.
- **US-PROFILE-002**: Sebagai pengguna, saya ingin melihat indikator loading saat data profil sedang dimuat dan pesan error beserta opsi muat ulang jika pengambilan data gagal.
- **US-PROFILE-003**: Sebagai pengguna, saya ingin keluar dari akun saya melalui halaman Profil.

---

## 5. Functional Requirements

| ID | Requirement | Deskripsi Implementasi Aktual |
| :--- | :--- | :--- |
| **FR-001** | **Navigasi ke Halaman Profil** | Menekan tombol ikon profil pada `HomeHeader` mengarahkan pengguna ke rute `/profile` (`router.push('/profile')`) dengan judul header `'Profil'`. |
| **FR-002** | **Custom Hook `useProfile`** | Hook `useProfile` (`src/hooks/use-profile.ts`) menggunakan `accessToken` dari `useAuth()` dan `useFocusEffect` untuk memuat ulang data profil setiap kali layar mendapat fokus, serta mengekspos `{ profile, isLoading, error, refresh }`. |
| **FR-003** | **Request Endpoint `/profile`** | Fungsi `getProfile(token)` (`src/services/profile.ts`) mengirim request `GET /profile` menggunakan `apiRequest` dengan header `Authorization: Bearer <accessToken>`. |
| **FR-004** | **Data Response yang Digunakan** | Dari response endpoint `/profile`, `getProfile` memetakan dan mengembalikan tipe `UserProfile` yang hanya mencakup field `name` dan `email`. |
| **FR-005** | **Tampilan Informasi Profil (UI)** | `ProfileScreen` menampilkan kartu berisi dua baris *read-only*: label `Name` dengan nilai `profile.name`, dan label `Email` dengan nilai `profile.email`. |
| **FR-006** | **Loading & Error State Profil** | Selama `isLoading === true`, UI menampilkan `ActivityIndicator` (`#315FEA`). Jika `error` terjadi, UI menampilkan pesan error (`accessibilityRole="alert"`) dan tombol `'Coba lagi'` yang memanggil `refresh()`. |
| **FR-007** | **Sign Out** | `ProfileScreen` menyediakan tombol `Keluar` yang memanggil `signOut()` dari `useAuth()`. Selama proses berjalan, tombol menampilkan `ActivityIndicator` dan dinonaktifkan (`isSigningOut`). Jika gagal, menampilkan `Alert.alert('Gagal keluar', ...)`. |

---

## 6. User Flow

### Alur Membuka Halaman Profil
1. Pengguna berada di layar `HomeScreen` (`/(tabs)/home`) dan menekan ikon profil di pojok kanan atas (`HomeHeader`).
2. Aplikasi menavigasi ke rute `/profile` (`ProfileScreen`).
3. Hook `useProfile` memeriksa `accessToken` dari `useAuth()` dan memanggil `getProfile(accessToken)` (`GET /profile`).
4. Selama request berlangsung (`isLoading === true`), layar menampilkan `ActivityIndicator`.
5. Jika request berhasil, `ProfileScreen` menampilkan kartu berisi **Name** (`profile.name`) dan **Email** (`profile.email`).
6. Jika request gagal, `ProfileScreen` menampilkan pesan error dan tombol **Coba lagi** untuk memicu `refresh()`.

### Alur Keluar (Sign Out)
1. Pada `ProfileScreen`, pengguna menekan tombol **Keluar**.
2. State `isSigningOut` menjadi `true` dan tombol menampilkan `ActivityIndicator`.
3. `signOut()` menghapus token dari `expo-secure-store` dan mereset `accessToken` menjadi `null`.
4. `AppNavigator` mendeteksi `accessToken === null` dan mengarahkan pengguna ke `/login`.

---

## 7. UI/UX Requirements

- **Header**: Menggunakan Stack header bawaan `expo-router` dengan `headerShown: true` dan `title: 'Profil'` (terkonfigurasi di `src/app/_layout.tsx`).
- **Hero Profil**: Kartu biru dengan avatar inisial, nama, email, dan badge status aktif.
- **Informasi Akun**: Section berjudul "Informasi akun" dengan kartu Name dan Email yang dilengkapi ikon.
- **Kartu Informasi Profil**:
  - Container kartu dengan border `#E1E5ED`, radius `16`, dan latar `#FFFFFF`.
  - Baris pertama: label `'Name'` (`#64748B`, `12px`) dan nilai `profile.name` (`#111827`, `15px`).
  - Pemisah horizontal `1px` (`#E1E5ED`).
  - Baris kedua: label `'Email'` (`#64748B`, `12px`) dan nilai `profile.email` (`#111827`, `15px`).
- **Status Box**: `ActivityIndicator` terpusat saat loading, atau teks error `#B42318` dengan tombol `'Coba lagi'` berwarna `#315FEA`.
- **Tombol Keluar**: Ditempatkan di bagian bawah layar dengan border `#FECACA`, latar `#FFF7F7`, ikon `log-out-outline`, dan teks `'Keluar'` berwarna `#B42318`.

---

## 8. Business Rules

- **BR-PROFILE-001**: Pengambilan data profil hanya dilakukan apabila `accessToken` tersedia; jika `!accessToken`, `profile` diatur menjadi `null` dan `isLoading` menjadi `false`.
- **BR-PROFILE-002**: Informasi profil yang disimpan dan ditampilkan dibatasi hanya pada **Name** dan **Email** (`UserProfile`).
- **BR-PROFILE-003**: Halaman profil bersifat *read-only* (tidak menyediakan fitur pengubahan data profil).

---

## 9. Validation & Error Handling

| Kondisi | Pesan / Perilaku |
| :--- | :--- |
| `accessToken` tidak tersedia saat `useProfile` dijalankan | Request ke `/profile` tidak dikirim; `profile` bernilai `null` dan `isLoading` bernilai `false`. |
| API `/profile` mengembalikan status `401` dengan token terlampir | `apiRequest` memanggil `unauthorizedHandler` untuk mengakhiri sesi dan mengarahkan pengguna ke `/login`. |
| API `/profile` gagal (network error / status non-2xx lain) | `useProfile` menangkap error menggunakan `getErrorMessage(cause)` dan menampilkannya pada UI beserta tombol `'Coba lagi'`. |
| Gagal saat `signOut()` | Menampilkan `Alert.alert('Gagal keluar', getErrorMessage(cause))`. |

---

## 10. Acceptance Criteria

- [x] Menekan ikon profil pada `HomeHeader` membuka layar `/profile` dengan judul `'Profil'`.
- [x] Custom hook `useProfile` tersedia dan memanggil endpoint `GET /profile` dengan `Bearer` token.
- [x] Data yang digunakan dan ditampilkan pada UI hanya `Name` dan `Email`.
- [x] UI menampilkan `ActivityIndicator` saat data `/profile` dimuat dan menampilkan pesan error beserta tombol `'Coba lagi'` jika request gagal.
- [x] Tombol `'Keluar'` menghapus token sesi dan mengarahkan pengguna ke `/login`.

---

## 11. Dependencies

- `expo-router`: Navigasi ke `/profile`, `useFocusEffect`, dan konfigurasi header layar.
- `AuthProvider` / `useAuth` (`src/providers/auth-provider.tsx`): Penyedia `accessToken` dan fungsi `signOut()`.
- `apiRequest` (`src/services/api.ts`): HTTP client untuk request `GET /profile`.
- `getErrorMessage` (`src/utils/errors.ts`): Utilitas ekstraksi pesan error.
- `UserProfile` (`src/types/api.ts`): Definisi tipe `{ name: string; email: string }`.

---

## 12. Implementation Notes

- Pada `src/hooks/use-profile.ts`, `isFocused` ref digunakan di dalam `useFocusEffect` untuk mencegah pembaruan state setelah layar kehilangan fokus atau di-unmount (mengikuti pola `useNotes` pada `src/hooks/use-notes.ts`).
- `getProfile` pada `src/services/profile.ts` secara eksplisit hanya mengembalikan `{ name: response.name, email: response.email }` agar field lain yang mungkin dikembalikan backend tidak ikut terekspos ke state UI.
