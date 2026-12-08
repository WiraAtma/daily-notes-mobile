# Dokumentasi Product Requirements Document (PRD) — Daily Notes Mobile

Dokumentasi ini berisi daftar Product Requirements Document (PRD) berbasis fitur untuk aplikasi **Daily Notes Mobile** (`daily-notes-mobile`). Seluruh dokumen disusun berdasarkan hasil analisis source code aktual pada direktori `src/` dan `app.json`.

---

## Daftar PRD Fitur

| ID | Fitur | Deskripsi Singkat | Status Implementasi | Dokumen |
| :--- | :--- | :--- | :--- | :--- |
| **PRD-AUTH-001** | **Authentication / Login** | Mekanisme login dengan email & password (`POST /auth/login`), penyimpanan token di `expo-secure-store`, validasi sesi JWT, dan redirect otomatis melalui `AuthProvider` & `AppNavigator`. | **Implemented** | [PRD-AUTH-001-login.md](./authentication/PRD-AUTH-001-login.md) |
| **PRD-NOTE-001** | **Notes** | Pengelolaan catatan harian (list, detail, create, update, delete) melalui API `/notes`, *rich text editor*, unggah & resize gambar, serta integrasi *Tanya AI*. | **Implemented** | [PRD-NOTE-001-notes.md](./notes/PRD-NOTE-001-notes.md) |
| **PRD-PROFILE-001** | **Profile** | Halaman profil pengguna (`/profile`) dengan navigasi dari `HomeHeader`, pengambilan data `Name` dan `Email` dari endpoint `/profile` melalui hook `useProfile`, serta aksi `Keluar`. | **Implemented** | [PRD-PROFILE-001-profile.md](./profile/PRD-PROFILE-001-profile.md) |
| **PRD-SEARCH-001** | **Search** | Pencarian catatan secara lokal (*client-side filtering*) pada tab `Cari` menggunakan data `useNotes()`, parameter URL `q`, *highlight* kata kunci, pengurutan Terbaru/Terlama, dan tag populer. | **Implemented** *(Local Client-Side Search)* | [PRD-SEARCH-001-search.md](./search/PRD-SEARCH-001-search.md) |
| **PRD-SETTING-001** | **Settings** | Pengaturan sederhana meliputi Reminder (`Pengingat Harian` & `Waktu Pengingat`), Notifications (`Expo Notifications` lokal), serta Permissions (izin akses kamera & galeri foto). | **Partially Implemented** *(UI toggle reminder & izin kamera/galeri pada image picker tersedia; persistensi, time picker, dan `expo-notifications` belum diimplementasikan)* | [PRD-SETTING-001-settings.md](./settings/PRD-SETTING-001-settings.md) |

---

## Struktur Direktori

```text
docs/
└── prd/
    ├── README.md
    ├── authentication/
    │   └── PRD-AUTH-001-login.md
    ├── notes/
    │   └── PRD-NOTE-001-notes.md
    ├── profile/
    │   └── PRD-PROFILE-001-profile.md
    ├── search/
    │   └── PRD-SEARCH-001-search.md
    └── settings/
        └── PRD-SETTING-001-settings.md
```
