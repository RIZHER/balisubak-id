# 02 · Arsitektur Sistem, Konfigurasi & Keamanan

Dokumen ini menjelaskan arsitektur *end-to-end* **BaliSubak.id**, daftar dependensi, siklus *request* Inertia.js, konfigurasi lingkungan, mekanisme autentikasi, *shared props*, serta strategi *error handling* multi-lapis.

---

## 1. Diagram Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Client["Browser (Desktop & Mobile)"]
        React["React 18.2 + Inertia v2"]
        Helper["imageUploadHelper.js\n(Pre-kompres WebP 85%)"]
        Leaflet["Leaflet + react-leaflet v4"]
        ErrUI["AppErrorBoundary +\nErrorAlertModal + Sonner"]
    end

    subgraph Server["Laravel 13 Application (PHP 8.3/8.4)"]
        Router["routes/web.php & auth.php\n(Middleware & Throttle)"]
        InertiaMW["HandleInertiaRequests\n(appDebug, auth, flash, adminNotifications)"]
        Controllers["Controllers\n(7 Public + 7 Admin)"]
        Requests["5 Form Requests\n(Validasi & Pesan ID)"]
        ImgSvc["ImageOptimizationService\n(Intervention Image v4 -> WebP 85%)"]
        ExcHandler["bootstrap/app.php\n(APP_DEBUG-aware Exception Responder)"]
    end

    subgraph External["Storage, DB & External Services"]
        MySQL[("MySQL Database\n(konfigurasi via .env)")]
        Disk["Local Public Disk\nstorage/app/public -> public/storage"]
        OSM["OpenStreetMap Tiles\n& Nominatim API"]
    end

    React <-->|"XHR + X-Inertia Header"| Router
    Helper --> React
    Router --> InertiaMW --> Controllers
    Controllers --> Requests
    Controllers --> ImgSvc --> Disk
    Controllers <--> MySQL
    Controllers -->|"GET /admin/geocode (Cached 10m)"| OSM
    Leaflet -->|"Map Tiles"| OSM
    ExcHandler -->|"APP_DEBUG=false -> Error.jsx / Flash"| React
    ErrUI -.-> React
```

---

## 2. Tech Stack & Versi Dependensi Aktual

### Backend (`composer.json`)
| Paket | Versi | Peran |
| :--- | :--- | :--- |
| `php` | `^8.3` (Herd PHP 8.4 lokal) | Runtime bahasa PHP dengan ekstensi `gd` dan `imagick` |
| `laravel/framework` | `^13.17` | Core framework (Eloquent, Routing, Validation, Throttling) |
| `inertiajs/inertia-laravel` | `^2.0` | Server-driven SPA bridge |
| `intervention/image` | `^4.4` (`4.4.3`) | Pemrosesan gambar, orientasi EXIF, resize, & konversi WebP 85% |
| `tightenco/ziggy` | `^2.0` | Ekspos *named routes* Laravel (`route('...')`) ke JavaScript |
| `laravel/breeze` (dev) | `^2.4` | Scaffolding autentikasi session-based |
| `phpunit/phpunit` (dev) | `^12.5.12` | Unit & Feature Testing |

### Frontend (`package.json`)
| Paket | Versi | Peran |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^18.2.0` | Library UI |
| `@inertiajs/react` | `^2.0.0` | Client Inertia (`useForm`, `usePage`, `router`, `Link`, `Head`) |
| `vite` + `laravel-vite-plugin` | `^8.0.0` / `^3.1` | Bundler & HMR |
| `tailwindcss` | `^3.2.1` | Utility-first CSS (konfigurasi HSL v3 di `tailwind.config.js`) |
| `tailwindcss-animate` & `@tailwindcss/forms` | `^1.0.7` / `^0.5.3` | Animasi modal Shadcn & reset form |
| `@radix-ui/react-*` (Shadcn UI v2.3.0) | `^1.x` / `^2.x` | Primitif aksesibel untuk Dialog, Tabs, DropdownMenu, Select, Label, Slot |
| `leaflet` & `react-leaflet` | `^1.9.4` / `^4.2.1` | Peta spasial interaktif (v4 dipilih agar kompatibel penuh dengan React 18) |
| `lucide-react` | `^1.89.0` | Ikonografi konsisten (`strokeWidth={1.75}`) |
| `sonner` | `^2.0.8` | Toast notification global |

---

## 3. Konfigurasi Lingkungan & Infrastruktur

### 3.1. Database (`.env`)
Template konfigurasi untuk **MySQL lokal** (mis. MAMP di macOS — isi nilai aktual hanya di file `.env` lokal dan jangan pernah di-commit ke Git):
```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=<PORT_MYSQL_LOKAL>
DB_DATABASE=<NAMA_DATABASE>
DB_USERNAME=<DB_USERNAME>
DB_PASSWORD=<DB_PASSWORD>
```
> **Catatan Testing:** `phpunit.xml` menggunakan database terisolasi (`RefreshDatabase`) agar `php artisan test` tidak menghapus data operasional pada `balisubak_id`.

### 3.2. Batas Upload PHP (`public/.user.ini` & Herd `php.ini`)
File `public/.user.ini` telah ditambahkan:
```ini
upload_max_filesize = 12M
post_max_size = 100M
max_file_uploads = 20
```
> **Penting (Herd PHP CLI / Built-in Server):** `php artisan serve` tidak selalu membaca `.user.ini` jika `php.ini` bawaan Herd memakai batas default (`upload_max_filesize=2M`, `post_max_size=8M`). Karena itu, sistem menggunakan **strategi ganda**:
> 1. Browser melakukan pre-optimasi (`imageUploadHelper.js`) mengecilkan foto <= 10 MB menjadi WebP 85% (~250–600 KB) sebelum dikirim.
> 2. Server tetap mengonversi & memvalidasi dengan batas `max:10240` (10 MB per foto) melalui `ImageOptimizationService`.

### 3.3. Penyimpanan Media (`storage/app/public`)
Seluruh gambar hasil upload disimpan di `storage/app/public/` dan diakses publik via symlink `public/storage` (`php artisan storage:link`):
- `subak-covers/*.webp` — Foto sampul kawasan Subak
- `education-points/*.webp` — Thumbnail titik edukasi
- `galleries/official/*.webp` — Dokumentasi resmi pengelola
- `galleries/visitor/*.webp` — Kontribusi foto pengunjung

---

## 4. Middleware & Inertia Shared Props

Didefinisikan di `app/Http/Middleware/HandleInertiaRequests.php` dan didaftarkan pada grup `web` di `bootstrap/app.php`.

Setiap halaman Inertia otomatis menerima *shared props* berikut:

| Prop | Tipe | Sumber | Kegunaan |
| :--- | :--- | :--- | :--- |
| `appDebug` | `boolean` | `config('app.debug')` | Mengatur perilaku *error handling* sisi frontend (`app.jsx`). |
| `auth.user` | `User \| null` | `$request->user()` | Informasi admin yang sedang login (`id`, `name`, `email`, `role`). |
| `flash.success` | `string \| null` | Session flash | Memicu `toast.success(...)` di `PublicLayout` dan `AdminLayout`. |
| `flash.error` | `string \| null` | Session flash | Memicu `toast.error(...)` di `PublicLayout` dan `AdminLayout`. |
| `adminNotifications` | `object \| null` | Lazy closure (hanya dieksekusi jika `$request->user()` ada) | Menyediakan angka *badge* & 5 postingan terbaru secara global di panel Admin. |

Struktur `adminNotifications`:
```json
{
  "unreviewedPostsCount": 5,
  "unreviewedFeedbacksCount": 3,
  "totalUnreviewedCount": 8,
  "recentVisitorPosts": [
    {
      "id": 7,
      "subak_area_id": 1,
      "title": "Sore di pematang Jatiluwih",
      "contributor_name": "Nadia Putri",
      "contributor_origin": "Bandung",
      "image_path": "...",
      "image_url": "...",
      "all_image_urls": ["..."],
      "status": "published",
      "is_reviewed": false,
      "created_at": "...",
      "subak_area": { "id": 1, "name": "Subak Jatiluwih", "slug": "jatiluwih" }
    }
  ]
}
```
> **Efisiensi:** Karena dibungkus dalam *closure* dengan pengecekan `if (! $request->user()) return null;`, query notifikasi **tidak pernah dijalankan** untuk pengunjung publik.

---

## 5. Arsitektur Autentikasi & Keamanan

1. **Pemisahan Akses Publik vs Admin:**
   - Pengunjung dapat menjelajah, melihat peta, menyumbang foto (*auto-publish*), dan mengisi buku tamu **tanpa login**.
   - Semua rute `/admin/*` diproteksi middleware `['auth']`.
   - Tidak ada tautan/tombol login admin di `PublicLayout` (navbar maupun footer) sesuai desain akses manual ke `/login`.
   - **Registrasi Publik Dinonaktifkan:** Rute `GET/POST /register` dihapus dari `routes/auth.php` sehingga tidak ada pihak luar yang dapat mendaftar sebagai pengelola.
   - Setelah login berhasil, `/dashboard` otomatis *redirect* ke `admin.dashboard` (`/admin/dashboard`).
2. **Rate Limiting (Anti-Spam & Proteksi API Eksternal):**
   - `POST /kontribusi-foto`: `throttle:5,1` (maks. 5 unggahan per menit per IP).
   - `POST /umpan-balik`: `throttle:5,1` (maks. 5 ulasan per menit per IP).
   - `GET /admin/geocode`: `throttle:30,1` (maks. 30 pencarian per menit per user/IP, ditambah *caching* 10 menit agar mematuhi kebijakan penggunaan Nominatim OpenStreetMap).
3. **Proteksi Upload & Validasi:**
   - Validasi ketat tipe gambar (`image`, `mimes:jpeg,png,jpg,webp`, `max:10240`) di `FormRequest`.
   - Re-encoding gambar melalui **Intervention Image v4** (`WebpEncoder(quality: 85, strip: true)`) otomatis menyingkirkan metadata EXIF (termasuk GPS mentah kamera pribadi pengunjung) dan menetralisasi payload berbahaya di dalam file gambar.
   - Penamaan file acak aman menggunakan `Str::ulid()->toBase32().'.webp'`.
4. **Proteksi CSRF & XSS:**
   - Token CSRF otomatis ditangani oleh Inertia.js + Axios (`resources/js/bootstrap.js`).
   - React melakukan *escaping* teks secara default.

---

## 6. Strategi Error Handling Multi-Lapis (`APP_DEBUG`-Aware)

Sistem menangani error secara berbeda antara mode **Development (`APP_DEBUG=true`)** dan **Production (`APP_DEBUG=false`)** agar developer tetap mendapat *stack trace* penuh saat ngoding, namun pengguna tidak pernah melihat halaman error teknis Laravel.

### Lapis 1 — Backend Exception Responder (`bootstrap/app.php`)
| Kondisi | Saat `APP_DEBUG=true` | Saat `APP_DEBUG=false` |
| :--- | :--- | :--- |
| Request `api/*` atau non-Inertia JSON | JSON error standar Laravel | JSON error standar Laravel |
| **HTTP `413` (`PostTooLargeException`)** | Stack trace Laravel | `back()->with('error', 'Total ukuran foto yang diunggah melebihi batas server...')` |
| **HTTP `419` (CSRF / Session Expired)** | Stack trace Laravel | `back()->with('error', 'Sesi halaman telah berakhir...')` |
| **HTTP `429` (Rate Limit / Throttle)** | Stack trace Laravel | `back()->with('error', 'Terlalu banyak percobaan pengiriman...')` |
| **HTTP `403`, `404`, `500`, `503`** | Halaman Ignition / Stack trace | Render Inertia `Pages/Error.jsx` dengan HTTP status code asli (`403`/`404`/`500`/`503`) |

### Lapis 2 — Inertia Global Router Listeners (`resources/js/app.jsx`)
- `router.on('invalid', ...)`: Jika respons server bukan respons Inertia yang valid (misal 413 dari reverse proxy, 419, 429, 502) dan `isDebugMode === false`, panggil `event.preventDefault()` lalu tampilkan `ErrorAlertModal` dengan pesan ramah Bahasa Indonesia.
- `router.on('exception', ...)`: Jika terjadi putus koneksi / network error dan `isDebugMode === false`, tampilkan `ErrorAlertModal` bertajuk *"Koneksi terganggu"* beserta tombol **Muat Ulang**.

### Lapis 3 — React Runtime Error Boundary (`AppErrorBoundary` di `resources/js/app.jsx`)
- Menangkap error JavaScript tak terduga di pohon komponen React (seperti referensi undefined saat rendering) agar layar tidak menjadi putih kosong (*white screen of death*).
- Menampilkan kartu fallback ramah *"Tampilan mengalami kendala"* dengan tombol **Muat Ulang Halaman**. Saat `APP_DEBUG=true`, pesan `error.message` asli ditampilkan untuk memudahkan perbaikan cepat.
