# Dokumentasi Sistem — BaliSubak.id

**BaliSubak.id** adalah Sistem Informasi Pemetaan Spasial dan Dokumentasi Visual Kawasan Ekowisata Subak berbasis web yang berlandaskan filosofi **Tri Hita Karana** (*Palemahan* & *Pawongan*).

Folder `docs/` ini berfungsi sebagai **pusat dokumentasi teknis lengkap** untuk membantu pengembangan fitur lanjutan, pemeliharaan kode, *onboarding* developer, maupun pelacakan *bug* (*debugging*).

---

## Peta Dokumen (Per Kategori)

| No | File | Kategori | Cakupan Utama |
| :-: | :--- | :--- | :--- |
| 00 | [`README.md`](./README.md) | **Indeks & Ringkasan** | Peta dokumen, perbandingan PRD awal vs implementasi aktual, serta ringkasan stack & perintah lokal. |
| 01 | [`01-prd-awal.md`](./01-prd-awal.md) | **PRD Awal (Arsip)** | Dokumen *Product Requirements Document* asli yang dikirim di awal proyek (*baseline*). |
| 02 | [`02-arsitektur-sistem.md`](./02-arsitektur-sistem.md) | **Arsitektur & Keamanan** | Tech stack, alur request Inertia.js, konfigurasi MAMP/Herd/Vite/Tailwind, autentikasi, notifikasi *shared props*, dan *error handling* berbasis `APP_DEBUG`. |
| 03 | [`03-database-dan-model.md`](./03-database-dan-model.md) | **Database & Model** | Diagram ERD (Mermaid), spesifikasi seluruh tabel, migrasi, indeks, *foreign keys*, Eloquent Models, *casts*, *accessors*, *scopes*, dan Seeder. |
| 04 | [`04-backend-routing-controller-service.md`](./04-backend-routing-controller-service.md) | **Backend, Route & Service** | Matriks lengkap semua route (Publik, Auth, Admin, Geocode), spesifikasi 14 Controller, 5 Form Requests, `ImageOptimizationService` (WebP 85%), dan Nominatim Geocoding Proxy. |
| 05 | [`05-frontend-ui-ux-dan-komponen.md`](./05-frontend-ui-ux-dan-komponen.md) | **Frontend, UI/UX & Peta** | Design System, halaman Publik & Admin (Desktop + Mobile 6-tab), `SubakInteractiveMap`, `MiniLocationMap` (gambar jalur/zona + GPS + cari jalan), `LightboxModal`, dan `imageUploadHelper.js`. |
| 06 | [`06-pengembangan-testing-dan-troubleshooting.md`](./06-pengembangan-testing-dan-troubleshooting.md) | **Pengembangan, Testing & Debugging** | Setup lokal (MAMP/DBeaver/Vite), *checklist* tambah fitur baru, panduan 48 PHPUnit Tests, serta katalog 10 *bug* historis & matriks *troubleshooting*. |

---

## Evolusi Sistem: PRD Awal vs. Implementasi Aktual

Dalam proses pengembangan dan evaluasi UX lapangan, sistem **BaliSubak.id** mengalami beberapa peningkatan penting dibandingkan [PRD Awal (`01-prd-awal.md`)](./01-prd-awal.md):

| Aspek | PRD Awal (Baseline) | Implementasi Aktual Saat Ini |
| :--- | :--- | :--- |
| **Versi Framework** | Laravel 11/12 | **Laravel 13** (`^13.17`) + PHP 8.3/8.4 + Inertia.js v2 (`@inertiajs/react ^2.0`) + React 18.2 + Vite 8 |
| **Multi-Foto Galeri** | 1 foto per entri (`visual_galleries.image_path`, maks. 4 MB) | **Multi-foto ternormalisasi** via tabel `visual_gallery_images`: Pengunjung hingga **8 foto**, Pengelola hingga **10 foto**, batas **10 MB per foto** (bukan total). |
| **Kompresi & Optimasi Foto** | Simpan file mentah langsung ke disk | **Dual-layer WebP 85%**: pre-kompresi di browser (`imageUploadHelper.js`) + kompresi server-side **Intervention Image v4** (`ImageOptimizationService`, maks. 2048px, EXIF orient & strip). |
| **Layer Spasial Peta** | Marker POI saja | Tambahan kolom JSON `trekking_route` (*Polyline*) & `conservation_zone` (*Polygon*) pada `subak_areas`, dengan *toggle* interaktif di peta publik. |
| **Input Lokasi & Spasial Admin** | Input manual `lat`/`lng` & klik peta sederhana | **3-Mode Gambar Visual** (`Titik Pusat`, `Jalur Trekking`, `Zona Konservasi`) dengan *vertex* bernomor bisa digeser, **GPS kontekstual** (`Lokasi Saya` / `+ Titik Jalur` / `+ Sudut Zona`), **Cari Jalan/Lokasi** (`/admin/geocode` via Nominatim), **Perbesar Peta**, dan **Sinkronisasi 2 Arah dengan Editor JSON opsional**. |
| **Umpan Balik & Rating** | Terkait ke `subak_area_id` saja | Ditambah relasi opsional `education_point_id` (`nullOnDelete`) agar pengunjung bisa memberi rating spesifik per Titik Edukasi. |
| **Admin Mobile UX** | Fokus Admin Desktop | Admin Desktop dipertahankan utuh + tambahan **Admin Mobile** (`< lg` / `< md`): *bottom navbar* 6 tab, *drawer sidebar*, dan *mobile card list* di seluruh halaman Admin. |
| **Lightbox Galeri** | Modal pratinjau sederhana | Fixed-aspect stage (`object-cover`) agar layout tidak berubah antar foto *portrait*/*landscape*, strip pratinjau adaptif, dan **popup Fullscreen** (`object-contain`) saat foto diklik. |
| **Error Handling** | Default Laravel | **`APP_DEBUG`-aware**: saat `APP_DEBUG=true` tampil stack trace native; saat `APP_DEBUG=false` tampil halaman `Error.jsx` (403/404/500/503), flash ramah (413/419/429), `ErrorAlertModal`, dan `AppErrorBoundary`. |
| **Automated Testing** | Belum dispesifikasikan | **48 PHPUnit Tests (331 assertions)** mencakup Unit (`ImageOptimizationService`, Models) dan Feature (Public Flow, Admin CRUD, Geocode, Error Handling, Auth). |

---

## Ringkasan Cepat Lingkungan Lokal

- **Database:** MySQL lokal (mis. MAMP MySQL — konfigurasi host, port, username, dan password diatur di file `.env` yang tidak di-commit ke repository)
- **Akun Admin Seeder (Lokal):**
  - URL Login (rute manual, tidak ada tombol di halaman publik): `/login`
  - Kredensial default pengembangan didefinisikan di `database/seeders/SubakSeeder.php` (*wajib ganti email & password sebelum deploy ke production*).
- **Perintah Cepat:**
  ```bash
  # Jalankan dev server Laravel + Vite
  php artisan serve
  npm run dev

  # Build produksi frontend
  npm run build

  # Reset & isi ulang database sampel
  php artisan migrate:fresh --seed

  # Jalankan seluruh automated test (48 tests)
  php artisan test
  ```

---

## Cara Menggunakan Dokumentasi Saat Debugging

1. **Error di halaman / tampilan rusak / masalah peta atau Lightbox?** → Mulai dari [`05-frontend-ui-ux-dan-komponen.md`](./05-frontend-ui-ux-dan-komponen.md) dan [`06-pengembangan-testing-dan-troubleshooting.md`](./06-pengembangan-testing-dan-troubleshooting.md).
2. **Error validasi, upload 413, kompresi WebP, atau rute 404/405?** → Cek [`04-backend-routing-controller-service.md`](./04-backend-routing-controller-service.md) dan [`02-arsitektur-sistem.md`](./02-arsitektur-sistem.md).
3. **Data tidak muncul, relasi kosong, atau migrasi gagal?** → Cek [`03-database-dan-model.md`](./03-database-dan-model.md).
4. **Ingin membandingkan dengan rencana awal atau membuat laporan akademik?** → Rujuk [`01-prd-awal.md`](./01-prd-awal.md) dan tabel evolusi di atas.
