# 06 · Panduan Pengembangan, Testing & Troubleshooting

Dokumen ini menjadi buku panduan praktis untuk setup lingkungan lokal, menambah fitur baru secara konsisten, menjalankan *automated test*, serta melacak dan mencegah *bug* berdasarkan riwayat kasus nyata di **BaliSubak.id**.

---

## 1. Setup Lingkungan Lokal & Perintah Operasional

### 1.1. Koneksi Database (MAMP MySQL & DBeaver)
1. Nyalakan **MAMP** di macOS dan pastikan server MySQL berjalan sesuai port pada konfigurasi MAMP lokal.
2. Buat database sesuai nilai `DB_DATABASE` di `.env` (via phpMyAdmin MAMP atau DBeaver).
3. Pengaturan koneksi **DBeaver** (New Connection → MySQL):
   - **Server Host:** sesuai `DB_HOST` di `.env` (umumnya `127.0.0.1`)
   - **Port:** sesuai `DB_PORT` di `.env` (mengikuti port MySQL MAMP lokal)
   - **Database:** sesuai `DB_DATABASE` di `.env`
   - **Username:** sesuai `DB_USERNAME` di `.env`
   - **Password:** sesuai `DB_PASSWORD` di `.env`
   - *Driver Properties* (jika muncul error public key / SSL): set `allowPublicKeyRetrieval = true` dan `useSSL = false`.
4. **Keamanan Kredensial:** Pastikan `.env` tetap berada di `.gitignore`, tidak menuliskan kredensial asli di file dokumentasi/kode, dan selalu mengganti akun admin bawaan seeder sebelum *deployment* ke *production*.

### 1.2. Instalasi & Menjalankan Proyek
```bash
# 1. Install dependensi PHP & JS
composer install
npm install

# 2. Pastikan symlink storage aktif
php artisan storage:link

# 3. Migrasi & isi data sampel
php artisan migrate:fresh --seed

# 4. Jalankan server pengembangan (2 terminal terpisah)
php artisan serve
npm run dev
```

### 1.3. Menghapus & Build Ulang Aset Vite (`public/build`)
Jika aset produksi terasa *stale* atau ingin melakukan clean rebuild:
```bash
rm -rf public/build
npm run build
```

### 1.4. Mode Development vs Production (`.env`)
- Saat pengembangan / debugging: `APP_DEBUG=true` → stack trace Laravel & pesan error React tampil detail.
- Saat demo publik / produksi: `APP_DEBUG=false` → aktifkan halaman `Pages/Error.jsx`, flash redirect 413/419/429, dan `ErrorAlertModal`.

---

## 2. Blueprint Menambah Fitur Baru (Standar Proyek)

Ikuti urutan ini setiap kali menambah entitas atau fitur baru agar arsitektur tetap bersih dan bebas regresi:

1. **Database & Model:**
   - Buat migrasi dengan indeks pada kolom yang sering difilter (`status`, `is_published`, `is_reviewed`, `category`) serta foreign key eksplisit (`cascadeOnDelete()` atau `nullOnDelete()`).
   - Definisikan `$fillable`, `casts()`, relasi, `scope*()`, dan accessor `*_url` di Model.
2. **Validasi & Backend:**
   - Buat `FormRequest` khusus dengan pesan validasi Bahasa Indonesia.
   - Jika ada upload gambar, **selalu** gunakan `ImageOptimizationService::storeAsWebp()` dan hapus gambar lama dengan `deleteLocal()` pada `update()`/`destroy()`.
   - Jika endpoint bisa diakses publik (`POST`), tambahkan middleware `throttle:5,1`.
   - Hindari `Undefined array key` untuk field `nullable`: gunakan `! empty($validated['field']) ? $validated['field'] : null` atau `$validated['field'] ?? null`.
3. **Frontend (React + Inertia):**
   - Gunakan helper `prepareUploadFiles()` dari `resources/js/lib/imageUploadHelper.js` untuk semua input foto.
   - Gunakan `useForm` Inertia; saat mengubah lebih dari 1 field dalam 1 callback (seperti `latitude` & `longitude`), gunakan functional updater `setData((prev) => ({ ...prev, a, b }))`.
   - Untuk halaman Admin baru: **wajib sediakan tampilan Mobile (`md:hidden` card list)** sekaligus **Desktop (`hidden md:block` table)** tanpa mengubah layout Desktop yang sudah ada.
4. **Verifikasi Wajib:**
   - Jalankan `npm run build` (pastikan 0 error Vite/Rollup).
   - Tambahkan atau perbarui test di `tests/Unit/` atau `tests/Feature/`, lalu jalankan `php artisan test`.

---

## 3. Dokumentasi Automated Test Suite (48 Tests, 331 Assertions)

Jalankan seluruh pengujian dengan:
```bash
php artisan test
```
Atau jalankan file spesifik saat debugging:
```bash
php artisan test tests/Feature/AdminCrudTest.php
php artisan test tests/Feature/ErrorHandlingTest.php
```

### Rincian Test Suite Kustom BaliSubak.id
| File Test | Jenis | Cakupan Pengujian |
| :--- | :---: | :--- |
| `tests/Unit/ImageOptimizationServiceTest.php` | Unit | Konversi JPEG besar (`3000×2000`) → WebP & scale down proporsional (`2048×1365`); mempertahankan dimensi gambar kecil (`640×480`); `deleteLocal()` menghapus file lokal & mengabaikan URL eksternal. |
| `tests/Unit/ModelRelationsAndAccessorsTest.php` | Unit | `User::isAdmin()`, casts & `cover_image_url` `SubakArea`, urutan `all_image_urls` + scopes `VisualGallery`, relasi `VisitorFeedback` ke `SubakArea` & `EducationPoint`. |
| `tests/Feature/BaliSubakFlowTest.php` | Feature | Render 5 halaman publik (`/`, `/peta`, `/subak/jatiluwih`, `/galeri?source=official`, `/etika-kunjungan`); unggah multi-foto pengunjung *auto-publish* tanpa login & konversi WebP; validasi 0 foto & > 8 foto ditolak; submit Buku Tamu dengan `education_point_id`; validasi rating di luar 1–5 ditolak. |
| `tests/Feature/AdminCrudTest.php` | Feature | Redirect guest dari seluruh rute `/admin/*` ke `/login`; akurasi *shared props* `adminNotifications` (`5 + 3 = 8`); CRUD penuh `SubakArea` (cover WebP + JSON trekking/zona + cleanup file lama); CRUD `EducationPoint`; CRUD multi-foto `OfficialGallery` (validasi minimal 1 foto tersisa, sync cover, hapus semua file WebP); moderasi postingan & umpan balik menurunkan counter notifikasi; endpoint `/admin/geocode` (proteksi auth + mocking HTTP Nominatim). |
| `tests/Feature/ErrorHandlingTest.php` | Feature | `APP_DEBUG=false`: render Inertia `Error.jsx` untuk `404` & `500`, redirect + flash error untuk `413` (`PostTooLargeException`) dan `429` (`throttle:5,1` pada percobaan ke-6); `APP_DEBUG=true`: berbagi `appDebug: true` & mempertahankan status/output error native Laravel (`413`). |
| `tests/Feature/Auth/*` & `ProfileTest.php` | Feature | Suite autentikasi Breeze (login, logout, password reset/confirm/update, profil, verifikasi email, dan konfirmasi registrasi publik tidak tersedia). |

---

## 4. Katalog Bug Historis & Matriks Troubleshooting

Bagian ini merangkum **10 kasus bug nyata** yang pernah terjadi selama pengembangan beserta akar masalah dan solusinya, agar tidak terulang kembali dan mempercepat debugging di masa depan.

| # | Gejala / Error | Akar Masalah | Solusi Permanen di Codebase |
| :-: | :--- | :--- | :--- |
| 1 | **`ERESOLVE` saat `npm install react-leaflet`** | `react-leaflet@5` mensyaratkan React 19, sedangkan proyek memakai React `18.2`. | Pin versi **`react-leaflet@^4.2.1`** di `package.json`. |
| 2 | **Style Shadcn rusak / warna transparan & error `require is not defined`** | `shadcn@latest` (v4) menghasilkan variabel `oklch(...)` yang tidak cocok dengan Tailwind v3 `hsl(var(...))`, serta CJS `require('tailwindcss-animate')` di file ESM. | Gunakan `shadcn@2.3.0`, simpan warna sebagai triplet HSL di `resources/css/app.css`, dan import `tailwindcssAnimate` via ESM di `tailwind.config.js`. |
| 3 | **Counter Lightbox melompat `1 dari 11` → `2 dari 3`** | Modal sempat mencampur daftar item galeri global dengan daftar foto milik 1 postingan; selain itu relasi `images` tidak selalu ter-load. | `LightboxModal` selalu memakai `item.all_image_urls` saja; tambahkan `protected $with = ['images'];` di `VisualGallery.php`; sinkronkan seeder 1:1. |
| 4 | **Foto *portrait* di Lightbox mendorong strip thumbnail keluar layar (desktop) / memotong teks info (mobile)** | `<img>` dengan `object-contain` di dalam flex/grid tanpa `min-h-0` & `grid-rows-1` mendorong tinggi container melebihi `640px`. | Gunakan `lg:grid-rows-1 lg:min-h-0 lg:overflow-hidden`, stage fixed-aspect dengan `<img>` `absolute inset-0 object-cover`, mobile scrollable body (`flex-1 overflow-y-auto`) dengan sticky close bar, plus overlay **Fullscreen** (`object-contain`). |
| 5 | **`413 PostTooLargeException` saat unggah banyak foto** | PHP default Herd membatasi `upload_max_filesize=2M` dan `post_max_size=8M`, sehingga 3–5 foto HP (14 MB+) ditolak sebelum masuk Laravel. | Pre-kompresi browser WebP 85% di `imageUploadHelper.js` (per foto maks. 10 MB → ~250–600 KB), fallback resize 1440px bila > 1.5 MB, tambah `public/.user.ini`, dan handler 413 ramah di `bootstrap/app.php`. |
| 6 | **`Undefined array key "education_point_id"` / `"slug"`** | Field `nullable` yang tidak dikirim pada request menghasilkan key tidak ada di array `$request->validated()`. | Selalu akses dengan `! empty($validated['education_point_id']) ? $validated['education_point_id'] : null` di seluruh Controller. |
| 7 | **Peta di Form Titik Edukasi tidak menampilkan GPS & Cari Jalan** | `EducationPointForm.jsx` sempat mengirim nama prop lama (`interactive`, `onLocationChange`) yang tidak sesuai dengan kontrak `MiniLocationMap.jsx`. | Pastikan selalu mengirim prop `interactivePicker` dan `onCoordinateChange` serta functional `setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))`. |
| 8 | **Runtime crash `formatIndonesianDate is not defined` di Admin Umpan Balik** | Saat menambah kartu mobile (`md:hidden`) di `Admin/Feedbacks/Index.jsx`, helper & ikon Lucide lupa di-import (tertangkap aman oleh `AppErrorBoundary`). | Pastikan setiap fungsi helper dari `@/lib/constants` dan ikon dari `lucide-react` ter-import dan selalu verifikasi dengan `npm run build` + uji buka halaman. |
| 9 | **Menu `Dokumentasi Resmi` hilang di Bottom Navbar Admin Mobile** | `AdminLayout.jsx` awalnya membatasi `grid-cols-5` dengan `showInBottomBar: false` pada `Dokumentasi Resmi`. | Set `showInBottomBar: true` untuk semua 6 menu utama dan gunakan `grid-cols-6` pada bottom nav mobile. |
| 10 | **Tile Leaflet abu-abu / tidak penuh setelah klik "Perbesar Peta"** | Mengubah tinggi container peta secara dinamis tanpa memberi tahu instance Leaflet membuat Leaflet masih memakai dimensi viewport lama. | Tambahkan komponen `InvalidateMapSize` yang memanggil `map.invalidateSize()` setelah state `expanded` berubah (`setTimeout(..., 120)`). |

---

## 5. Checklist Cepat Saat Menemukan Bug Baru

1. **Cek konsol browser (DevTools) & tab Network:**
   - Status `422` → cek `errors` pada `useForm` dan aturan di `app/Http/Requests/*`.
   - Status `413` → cek apakah komponen upload sudah memanggil `prepareUploadFiles()` dari `imageUploadHelper.js`.
   - Status `419` → token CSRF kadaluarsa; muat ulang halaman.
   - Status `429` → terkena rate limiter (`throttle:5,1` atau `throttle:30,1`); tunggu 1 menit.
   - Status `500` → aktifkan sementara `APP_DEBUG=true` di `.env` atau baca log terbaru di `storage/logs/laravel.log`.
2. **Cek gambar tidak muncul (`404` pada `/storage/...`):**
   - Pastikan symlink `public/storage` mengarah ke `storage/app/public` (`php artisan storage:link`).
   - Pastikan `APP_URL` di `.env` sesuai dengan host & port yang dibuka di browser (mis. `http://127.0.0.1:8000`).
3. **Cek fitur GPS tidak bekerja di HP (jaringan lokal):**
   - Browser mobile (Chrome/Safari) hanya mengizinkan `navigator.geolocation` pada **HTTPS** atau **`localhost`**. Jika mengakses lewat IP LAN (mis. `http://192.168.1.x:8000`), gunakan HTTPS lokal (Laravel Herd `herd secure`) atau tunnel HTTPS (ngrok/Cloudflare Tunnel) saat pengujian GPS di HP.
4. **Cek pencarian alamat `/admin/geocode` gagal atau kosong:**
   - Pastikan mesin memiliki koneksi internet ke `nominatim.openstreetmap.org`.
   - Jika hasil lama masih muncul, hapus cache Laravel dengan `php artisan cache:clear`.
