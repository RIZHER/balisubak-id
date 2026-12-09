> **Catatan Arsip:** Ini adalah salinan lengkap **Product Requirements Document (PRD) Awal** (`prd_balisubak_id.md`) yang menjadi landasan awal pembangunan proyek **BaliSubak.id**.
> Untuk melihat spesifikasi implementasi terbaru (termasuk multi-foto WebP 85% 10 MB/foto, gambar peta Jalur Trekking & Zona Konservasi, GPS + Geocoding, Admin Mobile, Error Handling `APP_DEBUG`, dan 48 Unit/Feature Tests), silakan lihat [Indeks Dokumentasi](./README.md) dan dokumen `02`–`06`.

---

# Product Requirements Document (PRD)
## BaliSubak.id — Sistem Informasi Pemetaan dan Dokumentasi Visual Kawasan Ekowisata Subak Berbasis Web untuk Edukasi Wisatawan dan Masyarakat Lokal

---

## 1. Informasi Umum & Ruang Lingkup Proyek

* **Nama Aplikasi:** **BaliSubak.id**
* **Tagline:** *Menjelajah Harmoni Alam & Budaya Subak Bali*
* **Judul Penelitian / Tugas:** Pengembangan Sistem Informasi Pemetaan dan Dokumentasi Visual Kawasan Ekowisata Subak Berbasis Web untuk Edukasi Wisatawan dan Masyarakat Lokal
* **Landasan Filosofi (Tri Hita Karana):**
  * **Pawongan (Harmoni Antarmanusia):** Membangun ruang kolaborasi dan interaksi edukatif antara pengelola lokal (*pekaseh*, petani, Pokdarwis) dengan wisatawan maupun masyarakat luas melalui panduan etika kunjungan, buku tamu, dan partisipasi aktif pengunjung dalam menyumbangkan dokumentasi visual lapangan.
  * **Palemahan (Harmoni dengan Alam):** Mengampanyekan pelestarian sistem irigasi tradisional Subak (*temuku*, *telabah*, *empelan*), ekosistem sawah berkelanjutan, dan kesadaran menjaga kebersihan kawasan pertanian melalui pemetaan spasial dan narasi visual.
* **Target Waktu Pengerjaan (MVP):** 7 Hari (1 Minggu) — Fokus pada *vertical slice* 1–3 kawasan percontohan (misalnya Subak Jatiluwih di Tabanan dan/atau kawasan Subak di Mengwi, Badung).
* **Tech Stack Utama:**
  * **Backend:** Laravel 11/12 (PHP 8.2+), Eloquent ORM, Laravel Breeze (Auth khusus Admin).
  * **Bridge:** Inertia.js (`@inertiajs/react`) — *Server-Driven SPA* tanpa REST API terpisah.
  * **Frontend:** React.js, Tailwind CSS, **Shadcn UI** (Radix UI primitives), Lucide React Icons.
  * **Pemetaan Spasial:** Leaflet.js / `react-leaflet` dengan *tile* OpenStreetMap (gratis, tanpa API key berbayar).
  * **Database:** MySQL / PostgreSQL.
  * **Penyimpanan Media:** Laravel Local Public Disk (`storage/app/public` via `php artisan storage:link`).

---

## 2. Latar Belakang Permasalahan

Subak merupakan sistem irigasi tradisional masyarakat Bali yang diakui sebagai Warisan Budaya Dunia UNESCO dan menjadi manifestasi nyata filosofi **Tri Hita Karana**. Meskipun banyak kawasan Subak mulai dikembangkan sebagai destinasi ekowisata, terdapat tiga permasalahan utama di lapangan:

1. **Minimnya Informasi Spasial & Edukasi Terstruktur (*Palemahan*):** Wisatawan umumnya hanya menikmati panorama sawah secara pasif tanpa memahami fungsi ekologis, jalur air, maupun struktur irigasi tradisional (*temuku*, *telabah*, *bedugul*).
2. **Kurangnya Panduan Etika & Komunikasi Dua Arah (*Pawongan*):** Ketiadaan media digital terpusat yang menjelaskan etika berkunjung sering memicu perilaku kurang tepat di lahan pertanian (menginjak pematang, membuang sampah, atau menerbangkan drone di area sakral).
3. **Dokumentasi Visual yang Tersebar & Satu Arah:** Belum ada platform yang memadukan dokumentasi resmi terkurasi dari pengelola lokal dengan kontribusi dokumentasi visual langsung dari wisatawan yang sedang berkunjung di lapangan.

---

## 3. Tujuan Pembuatan Sistem

1. Menyediakan **peta interaktif berbasis web** pada **BaliSubak.id** untuk memetakan kawasan ekowisata Subak beserta titik edukasi (*Point of Interest*), jalur *trekking*, dan zona konservasi (*Palemahan*).
2. Menyajikan **galeri dokumentasi visual terstruktur** pada setiap halaman detail Subak yang memisahkan secara jelas antara **Dokumentasi Resmi Pengelola** dan **Postingan Pengunjung**.
3. Menerapkan mekanisme **Auto-Publish (Tanpa Login) + Post-Moderation** untuk postingan pengunjung agar wisatawan di lapangan dapat langsung menyumbangkan foto tanpa hambatan (*zero friction*) dan langsung melihat hasil unggahannya.
4. Menyediakan **sistem notifikasi pada Panel Admin** setiap kali ada postingan baru atau umpan balik dari pengunjung, sehingga pengelola (*pekaseh*/Pokdarwis) dapat melakukan pengawasan cepat (*post-moderation*).
5. Menyediakan **Panduan Etika Kunjungan (*Visitor Guidelines*)** dan **Buku Tamu Edukatif** untuk memperkuat nilai *Pawongan*.

---

## 4. Kebutuhan Sistem

### 4.1. Kebutuhan Fungsional

#### A. Sisi Pengunjung (User / Client — Publik, Tanpa Login)
1. **Beranda (Landing Page):**
   * *Hero section* dengan visual lanskap Subak dan ajakan eksplorasi peta.
   * Ringkasan filosofi *Pawongan* & *Palemahan*.
   * Statistik dinamis (jumlah kawasan Subak, titik edukasi, total dokumentasi resmi, dan total kontribusi pengunjung).
   * Daftar kawasan Subak unggulan.
2. **Peta Interaktif Kawasan Subak (`/peta`):**
   * Peta interaktif Leaflet dengan *custom marker* sesuai kategori titik (`irigasi`, `trekking`, `edukasi`, `spot_foto`, `budaya`).
   * *Filter* kategori titik dan pencarian kawasan.
   * *Popup* ringkas pada *marker* yang menampilkan foto *thumbnail*, kategori, ringkasan, dan tautan ke halaman Detail Kawasan Subak.
3. **Detail Kawasan Subak (`/subak/{slug}`):**
   * Header informasi kawasan (nama, kabupaten/kecamatan, koordinat, foto sampul).
   * Penjelasan terpisah mengenai aspek **Palemahan** (ekologi & irigasi) dan **Pawongan** (komunitas & etika).
   * Peta mini lokasi & daftar Titik Edukasi (*Point of Interest*) di kawasan tersebut.
   * **Sistem Dokumentasi 2 Tipe (Menggunakan Shadcn `Tabs`):**
     * **Tab 1 — Dokumentasi Resmi Pengelola:** Menampilkan foto terverifikasi (`source_type = 'official'`) dengan *badge* **"Resmi Pengelola"**.
     * **Tab 2 — Postingan Pengunjung:** Menampilkan foto & cerita yang disumbangkan wisatawan (`source_type = 'visitor'`, `status = 'published'`) dengan *badge* **"Kontribusi Pengunjung"**, nama kontributor, asal daerah, dan waktu unggah.
4. **Fitur Sumbang Dokumentasi / Buat Postingan Pengunjung (Auto-Publish):**
   * Tombol **"Sumbang Dokumentasi"** tersedia di halaman Detail Kawasan Subak (membuka Shadcn `Dialog` / Modal) maupun di halaman Galeri.
   * Form input: Kawasan Subak (otomatis terpilih jika dibuka dari halaman detail), Titik Edukasi terkait (opsional), Judul Foto, Cerita/Caption Singkat, Kategori (`lanskap`, `irigasi`, `aktivitas_petani`, `ekosistem`), Nama Kontributor, Asal Daerah (opsional), dan Unggah Foto (maks. 4 MB).
   * **Perilaku Auto-Publish:** Saat tombol Kirim ditekan dan validasi lolos, data langsung tersimpan dengan `source_type = 'visitor'`, `status = 'published'`, dan `is_reviewed = false`. Halaman otomatis me-*refresh* *props* Inertia sehingga **postingan langsung tampil di urutan paling atas pada Tab Postingan Pengunjung**, disertai *toast notification* sukses.
5. **Galeri Dokumentasi Visual Global (`/galeri`):**
   * Menampilkan seluruh foto berstatus `published` dari semua kawasan Subak.
   * *Filter* berdasarkan **Kawasan Subak**, **Kategori**, dan **Sumber Foto** (*Semua / Resmi Pengelola / Postingan Pengunjung*).
   * Fitur *Lightbox Modal* untuk melihat foto resolusi penuh beserta narasi edukatif dan info kontributor.
6. **Panduan Etika Kunjungan (`/etika-kunjungan`):**
   * Daftar visual *Do's & Don'ts* (Boleh & Tidak Boleh) saat berkunjung ke kawasan Subak berdasarkan nilai *Pawongan* dan *Palemahan*.
7. **Umpan Balik & Buku Tamu (`/subak/{slug}`):**
   * Form pengiriman kesan, pertanyaan, atau laporan kondisi kebersihan/irigasi oleh pengunjung (disimpan dengan `is_reviewed = false` untuk memicu notifikasi Admin).

#### B. Sisi Pengelola (Admin / Pekaseh / Pokdarwis — Wajib Login)
1. **Autentikasi Admin:** Login menggunakan email & password (Laravel Breeze, *registration* publik dinonaktifkan agar hanya admin terdaftar yang bisa masuk).
2. **Sistem Notifikasi Admin (Global di Navbar & Sidebar):**
   * Dikirim melalui **Inertia Shared Props** (`HandleInertiaRequests.php`) sehingga selalu aktif di seluruh halaman Admin.
   * **Ikon Lonceng Notifikasi di Navbar:** Menampilkan *badge* merah berisi total item baru yang belum ditinjau (`unreviewed_posts_count + unreviewed_feedbacks_count`).
   * **Dropdown Notifikasi:** Menampilkan 5 postingan pengunjung terbaru (`is_reviewed = false`) dengan *thumbnail* kecil, nama pengirim, kawasan Subak, dan waktu unggah, serta tautan langsung menuju halaman moderasi.
   * **Badge Angka di Sidebar:** Menandai menu *Postingan Pengunjung* dan *Umpan Balik* yang memiliki item baru.
3. **Dashboard Ringkasan (`/admin/dashboard`):**
   * Kartu statistik: Total Kawasan Subak, Total Titik Edukasi, Total Dokumentasi Resmi, Total Postingan Pengunjung, dan Jumlah Postingan Baru Belum Ditinjau.
   * Daftar cepat postingan pengunjung terbaru untuk langsung ditinjau.
4. **Manajemen Kawasan Subak (`/admin/subak`):** CRUD lengkap beserta pemilihan/input koordinat `latitude` & `longitude` dan unggah foto sampul.
5. **Manajemen Titik Edukasi / POI (`/admin/titik-edukasi`):** CRUD titik lokasi yang terhubung ke kawasan Subak.
6. **Manajemen Dokumentasi Resmi (`/admin/galeri-resmi`):** CRUD foto resmi pengelola (`source_type = 'official'`, otomatis `status = 'published'` dan `is_reviewed = true`).
7. **Post-Moderation Postingan Pengunjung (`/admin/postingan-pengunjung`):**
   * Menampilkan tabel/grid semua postingan pengunjung dengan *filter* status (`Belum Ditinjau`, `Sudah Ditinjau`, `Disembunyikan`).
   * **Aksi Cepat Admin:**
     * **Tandai Aman (`is_reviewed = true`):** Menghapus item dari daftar notifikasi baru dan tetap menampilkannya di publik.
     * **Sembunyikan (`status = 'hidden'`, `is_reviewed = true`):** Menarik foto dari tampilan publik tanpa menghapus data permanen (jika dianggap tidak pantas/spam).
     * **Tampilkan Kembali (`status = 'published'`):** Mengembalikan foto yang sebelumnya disembunyikan.
     * **Hapus Permanen:** Menghapus record database sekaligus file gambar dari *storage*.
8. **Moderasi Umpan Balik (`/admin/umpan-balik`):** Menandai sudah dibaca (`is_reviewed = true`), menampilkan/menyembunyikan di publik, atau menghapus pesan.

### 4.2. Kebutuhan Non-Fungsional
* **Mobile-First & Responsiveness:** Form "Sumbang Dokumentasi" dan Peta Interaktif harus nyaman diakses melalui *smartphone* saat wisatawan berada langsung di pematang sawah.
* **Keamanan & Anti-Spam:**
  * *Rate limiting* Laravel (`throttle:5,1` — maks. 5 kiriman per menit per IP) pada *endpoint* unggah postingan pengunjung dan umpan balik.
  * Validasi ketat MIME file (`image|mimes:jpeg,png,jpg,webp|max:4096`) pada Laravel `FormRequest`.
  * Proteksi CSRF otomatis oleh Inertia.js & Laravel.
* **Performa Visual:** Penggunaan atribut `loading="lazy"` pada seluruh kartu galeri serta *eager loading* Eloquent (`with()`) untuk mencegah *N+1 query*.

---

## 5. Perancangan Database

### 5.1. Skema Tabel Lengkap

#### 1. `users` (Admin / Pengelola)
| Kolom | Tipe Data | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `bigint unsigned` | `PK, AI` | Primary Key |
| `name` | `varchar(255)` | `NOT NULL` | Nama pengelola / admin |
| `email` | `varchar(255)` | `UNIQUE, NOT NULL` | Email login |
| `password` | `varchar(255)` | `NOT NULL` | Password hash |
| `role` | `enum('admin','editor')` | `DEFAULT 'admin'` | Hak akses pengelola |
| `remember_token` | `varchar(100)` | `NULLABLE` | Token sesi |
| `created_at`, `updated_at` | `timestamp` | `NULLABLE` | Timestamps |

#### 2. `subak_areas` (Kawasan Ekowisata Subak)
| Kolom | Tipe Data | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `bigint unsigned` | `PK, AI` | Primary Key |
| `name` | `varchar(255)` | `NOT NULL` | Nama kawasan (mis. Subak Jatiluwih) |
| `slug` | `varchar(255)` | `UNIQUE, NOT NULL` | URL slug |
| `regency` | `varchar(100)` | `NOT NULL` | Kabupaten (mis. Tabanan, Badung) |
| `district` | `varchar(100)` | `NOT NULL` | Kecamatan / Desa |
| `summary` | `text` | `NOT NULL` | Ringkasan kawasan |
| `palemahan_info` | `text` | `NOT NULL` | Narasi sistem irigasi & ekologi |
| `pawongan_info` | `text` | `NOT NULL` | Narasi peran pekaseh, masyarakat & etika |
| `latitude` | `decimal(10,7)` | `NOT NULL` | Koordinat pusat lintang |
| `longitude` | `decimal(10,7)` | `NOT NULL` | Koordinat pusat bujur |
| `cover_image` | `varchar(255)` | `NULLABLE` | Path gambar sampul |
| `is_published` | `boolean` | `DEFAULT true` | Status publikasi kawasan |
| `created_at`, `updated_at` | `timestamp` | `NULLABLE` | Timestamps |

#### 3. `education_points` (Titik Edukasi / POI pada Peta)
| Kolom | Tipe Data | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `bigint unsigned` | `PK, AI` | Primary Key |
| `subak_area_id` | `bigint unsigned` | `FK -> subak_areas.id (CASCADE)` | Kawasan induk |
| `name` | `varchar(255)` | `NOT NULL` | Nama titik (mis. Temuku Aya, Jalur Trekking) |
| `category` | `enum('irigasi','trekking','edukasi','spot_foto','budaya')` | `NOT NULL` | Kategori pin peta |
| `description` | `text` | `NOT NULL` | Penjelasan edukatif titik |
| `visitor_ethics` | `text` | `NULLABLE` | Catatan etika khusus titik ini |
| `latitude` | `decimal(10,7)` | `NOT NULL` | Koordinat lintang titik |
| `longitude` | `decimal(10,7)` | `NOT NULL` | Koordinat bujur titik |
| `thumbnail` | `varchar(255)` | `NULLABLE` | Path gambar titik |
| `created_at`, `updated_at` | `timestamp` | `NULLABLE` | Timestamps |

#### 4. `visual_galleries` (Dokumentasi Resmi & Postingan Pengunjung)
| Kolom | Tipe Data | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `bigint unsigned` | `PK, AI` | Primary Key |
| `subak_area_id` | `bigint unsigned` | `FK -> subak_areas.id (CASCADE)` | Kawasan Subak terkait |
| `education_point_id` | `bigint unsigned` | `FK -> education_points.id (SET NULL), NULLABLE` | Titik edukasi terkait (opsional) |
| `source_type` | `enum('official','visitor')` | `INDEX, NOT NULL` | Pembeda: Resmi Pengelola vs. Pengunjung |
| `title` | `varchar(255)` | `NOT NULL` | Judul foto / postingan |
| `caption` | `text` | `NOT NULL` | Cerita kunjungan / narasi edukatif |
| `category` | `enum('lanskap','irigasi','aktivitas_petani','ekosistem')` | `NOT NULL` | Kategori visual |
| `image_path` | `varchar(255)` | `NOT NULL` | Path file gambar di storage |
| `contributor_name` | `varchar(150)` | `NOT NULL` | Nama fotografer (resmi) / pengunjung |
| `contributor_origin` | `varchar(150)` | `NULLABLE` | Asal daerah/instansi pengunjung |
| `captured_at` | `date` | `NULLABLE` | Tanggal pengambilan foto |
| `status` | `enum('published','hidden')` | `INDEX, DEFAULT 'published'` | Auto-publish; admin bisa set `hidden` |
| `is_reviewed` | `boolean` | `INDEX, DEFAULT false` | `true` untuk official, `false` untuk visitor baru (pemicu notifikasi admin) |
| `created_at`, `updated_at` | `timestamp` | `NULLABLE` | Timestamps |

#### 5. `visitor_feedbacks` (Umpan Balik & Buku Tamu)
| Kolom | Tipe Data | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `bigint unsigned` | `PK, AI` | Primary Key |
| `subak_area_id` | `bigint unsigned` | `FK -> subak_areas.id (CASCADE)` | Kawasan terkait |
| `visitor_name` | `varchar(150)` | `NOT NULL` | Nama pengunjung |
| `origin` | `varchar(150)` | `NULLABLE` | Asal daerah/negara |
| `message` | `text` | `NOT NULL` | Kesan, pertanyaan, atau saran |
| `rating` | `tinyint unsigned` | `DEFAULT 5` | Skala 1–5 |
| `is_visible` | `boolean` | `DEFAULT true` | Tampil di halaman detail Subak |
| `is_reviewed` | `boolean` | `INDEX, DEFAULT false` | Pemicu notifikasi admin |
| `created_at`, `updated_at` | `timestamp` | `NULLABLE` | Timestamps |

---

## 6. Spesifikasi Routing & Inertia Endpoints

### 6.1. Public Routes (`routes/web.php`)
| Method | URI | Controller Action | Inertia Page / Respon |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | `Public\HomeController@index` | `Public/Home` |
| `GET` | `/peta` | `Public\MapController@index` | `Public/ExploreMap` |
| `GET` | `/subak/{slug}` | `Public\SubakController@show` | `Public/SubakDetail` |
| `GET` | `/galeri` | `Public\GalleryController@index` | `Public/Gallery` |
| `GET` | `/etika-kunjungan` | `Public\EthicsController@index` | `Public/EthicsGuide` |
| `POST` | `/kontribusi-foto` | `Public\VisitorPostController@store` *(middleware: `throttle:5,1`)* | Redirect back + flash success |
| `POST` | `/umpan-balik` | `Public\FeedbackController@store` *(middleware: `throttle:5,1`)* | Redirect back + flash success |

### 6.2. Admin Routes (`prefix: /admin`, `middleware: ['auth']`)
| Method | URI | Controller Action | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/dashboard` | `Admin\DashboardController@index` | Ringkasan statistik & postingan baru |
| `RESOURCE` | `/admin/subak` | `Admin\SubakAreaController` | CRUD Kawasan Subak |
| `RESOURCE` | `/admin/titik-edukasi` | `Admin\EducationPointController` | CRUD Titik Edukasi (POI) |
| `RESOURCE` | `/admin/galeri-resmi` | `Admin\OfficialGalleryController` | CRUD Dokumentasi Resmi (`official`) |
| `GET` | `/admin/postingan-pengunjung` | `Admin\VisitorPostModerationController@index` | Daftar postingan pengunjung & filter |
| `PATCH` | `/admin/postingan-pengunjung/{gallery}/review` | `Admin\VisitorPostModerationController@markReviewed` | Tandai aman (`is_reviewed = true`) |
| `PATCH` | `/admin/postingan-pengunjung/{gallery}/toggle-status` | `Admin\VisitorPostModerationController@toggleStatus` | Ubah `published` ↔ `hidden` |
| `DELETE` | `/admin/postingan-pengunjung/{gallery}` | `Admin\VisitorPostModerationController@destroy` | Hapus permanen + hapus file storage |
| `GET` | `/admin/umpan-balik` | `Admin\FeedbackModerationController@index` | Daftar umpan balik pengunjung |
| `PATCH` | `/admin/umpan-balik/{feedback}/review` | `Admin\FeedbackModerationController@markReviewed` | Tandai dibaca / ubah visibilitas |
| `DELETE` | `/admin/umpan-balik/{feedback}` | `Admin\FeedbackModerationController@destroy` | Hapus umpan balik |

---

## 7. Arsitektur Aplikasi & Struktur Direktori

### 7.1. Mekanisme Notifikasi Admin via Inertia Shared Props
Pada `app/Http/Middleware/HandleInertiaRequests.php`, tambahkan *shared props* khusus ketika `auth()->check()` bernilai `true`:
* `adminNotifications.unreviewedPostsCount`: `VisualGallery::where('source_type', 'visitor')->where('is_reviewed', false)->count()`
* `adminNotifications.unreviewedFeedbacksCount`: `VisitorFeedback::where('is_reviewed', false)->count()`
* `adminNotifications.recentVisitorPosts`: 5 data terbaru `VisualGallery` dengan `source_type = 'visitor'` dan `is_reviewed = false` (memuat `id`, `title`, `contributor_name`, `image_path`, `subak_area.name`, `created_at`).

### 7.2. Struktur Direktori Proyek
```text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Public/
│   │   │   ├── HomeController.php
│   │   │   ├── MapController.php
│   │   │   ├── SubakController.php
│   │   │   ├── GalleryController.php
│   │   │   ├── EthicsController.php
│   │   │   ├── VisitorPostController.php
│   │   │   └── FeedbackController.php
│   │   └── Admin/
│   │       ├── DashboardController.php
│   │       ├── SubakAreaController.php
│   │       ├── EducationPointController.php
│   │       ├── OfficialGalleryController.php
│   │       ├── VisitorPostModerationController.php
│   │       └── FeedbackModerationController.php
│   └── Requests/
│       ├── StoreSubakAreaRequest.php
│       ├── StoreEducationPointRequest.php
│       ├── StoreOfficialGalleryRequest.php
│       ├── StoreVisitorPostRequest.php
│       └── StoreFeedbackRequest.php
resources/js/
├── Components/
│   ├── ui/                          # Komponen Shadcn UI (Tabs, Dialog, Badge, Card, DropdownMenu, Toast)
│   ├── Map/
│   │   ├── SubakInteractiveMap.jsx  # Leaflet Map + Custom Markers + Filter
│   │   └── MiniLocationMap.jsx      # Peta kecil untuk halaman detail & form admin
│   ├── Gallery/
│   │   ├── GalleryCard.jsx          # Kartu foto dengan badge Resmi / Pengunjung
│   │   ├── LightboxModal.jsx        # Modal pratinjau layar penuh
│   │   └── VisitorPostModal.jsx     # Modal form "Sumbang Dokumentasi" (useForm Inertia)
│   └── Admin/
│       └── NotificationBell.jsx     # Dropdown notifikasi postingan baru di navbar admin
├── Layouts/
│   ├── PublicLayout.jsx
│   └── AdminLayout.jsx
└── Pages/
    ├── Public/
    │   ├── Home.jsx
    │   ├── ExploreMap.jsx
    │   ├── SubakDetail.jsx
    │   ├── Gallery.jsx
    │   └── EthicsGuide.jsx
    └── Admin/
        ├── Dashboard.jsx
        ├── SubakAreas/ (Index, Create, Edit)
        ├── EducationPoints/ (Index, Create, Edit)
        ├── OfficialGalleries/ (Index, Create, Edit)
        ├── VisitorPosts/ (Index — Post-Moderation)
        └── Feedbacks/ (Index)
```

---

## 8. Panduan UI/UX & Design System (BaliSubak.id)

### 8.1. Gaya Desain (*Visual Direction*)
**Konsep: *Organic Eco-Minimalism & Editorial Heritage***
* **Bersih & Fokus pada Visual (*Photo-First*):** Menggunakan ruang kosong (*whitespace*) yang lega agar fotografi sawah terasering, aliran air, dan aktivitas petani menjadi pusat perhatian utama.
* **Hangat & Membumi:** Menghindari warna hitam pekat (`#000000`) atau abu-abu dingin; diganti dengan nuansa batu alam hangat (*Warm Stone*) dan hijau daun padi untuk mencerminkan *Palemahan*.
* **Modern namun Berkarakter Lokal:** Tidak menggunakan ornamen tradisional Bali yang terlalu ramai pada antarmuka agar tetap modern dan cepat dimuat, melainkan menggunakan perpaduan tipografi editorial (*Serif* untuk judul) dan sentuhan warna bumi/emas padi.
* **Prinsip Gestalt:**
  * *Proximity & Grouping:* Informasi *Palemahan* dan *Pawongan* dipisahkan dalam kartu berdampingan yang jelas.
  * *Figure-Ground:* Kartu galeri putih bersih di atas latar belakang `stone-50` dengan *border* halus agar mudah dipindai mata.

### 8.2. Palet Warna (*Color System*)

#### A. Warna Utama & Permukaan (*Brand & Surface*)
| Peran Warna | Nama Nuansa | Kode HEX | Token Tailwind | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Primary** | Hijau Padi Tua | `#15803D` | `green-700` / `emerald-700` | Tombol utama (CTA), tautan aktif, header aksen, *badge* resmi |
| **Primary Hover** | Hijau Hutan | `#166534` | `green-800` / `emerald-800` | State *hover* tombol utama, *active state* navigasi |
| **Primary Soft** | Hijau Embun | `#ECFDF5` | `emerald-50` | Latar belakang kartu sorotan *Palemahan*, *pill* kategori aktif |
| **Secondary / Accent** | Emas Panen / Tanah | `#D97706` | `amber-600` | Aksen kultural, *badge* kontribusi pengunjung, rating bintang |
| **Accent Soft** | Krem Padi | `#FEF3C7` | `amber-100` | Latar belakang *badge* pengunjung & sorotan *Pawongan* |
| **Background** | Batu Kapur Hangat | `#FAFAF9` | `stone-50` | Latar belakang utama seluruh halaman publik & admin |
| **Surface / Card** | Putih Bersih | `#FFFFFF` | `white` | Latar belakang kartu galeri, modal, dropdown, sidebar |
| **Border** | Abu Batu Halus | `#E7E5E4` | `stone-200` | Garis tepi kartu, input form, pembatas (*divider*) |
| **Text Primary** | Arang Hangat | `#1C1917` | `stone-900` | Judul utama, teks isi berprioritas tinggi |
| **Text Muted** | Abu Tanah | `#57534E` | `stone-600` | Deskripsi sekunder, metadata tanggal, asal kontributor |

#### B. Warna Semantik & Pin Peta Interaktif (*Map Markers*)
| Kategori / Status | Kode HEX | Token Tailwind | Ikon Lucide | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Pin Irigasi** | `#0284C7` | `sky-600` | `Droplets` | Lokasi *temuku*, *telabah*, *empelan* |
| **Pin Trekking** | `#16A34A` | `green-600` | `Footprints` | Jalur jalan kaki / pematang wisata |
| **Pin Edukasi** | `#D97706` | `amber-600` | `BookOpen` | Titik informasi ekosistem & pertanian |
| **Pin Spot Foto** | `#9333EA` | `purple-600` | `Camera` | Lokasi panorama terasering terbaik |
| **Pin Budaya / Sakral** | `#DC2626` | `red-600` | `Landmark` | Pura Subak / *Bedugul* (zona wajib patuh etika) |
| **Notifikasi / Error** | `#E11D48` | `rose-600` | `Bell` / `AlertCircle` | *Badge* lonceng admin, validasi error, tombol hapus |

### 8.3. Tipografi (*Typography*)
Menggunakan kombinasi dua font dari Google Fonts yang ringan dan memiliki keterbacaan tinggi di layar ponsel:
* **Font Judul (*Display / Headings*):** `Plus Jakarta Sans` (SemiBold / Bold) atau `Lora` (Serif, opsional khusus *Hero Headline* & nama Kawasan Subak untuk nuansa editorial majalah ekowisata).
* **Font Antarmuka & Teks (*Body / UI*):** `Plus Jakarta Sans` (Regular 400, Medium 500, SemiBold 600) — sangat rapi untuk teks berbahasa Indonesia, tabel admin, dan label peta.

| Elemen | Ukuran (Desktop / Mobile) | Weight | Line Height |
| :--- | :--- | :--- | :--- |
| **Hero Title (H1)** | `48px` (`text-5xl`) / `32px` (`text-3xl`) | `700` (Bold) | `1.15` |
| **Section Heading (H2)** | `30px` (`text-3xl`) / `24px` (`text-2xl`) | `700` (Bold) | `1.25` |
| **Card Title (H3)** | `18px` (`text-lg`) / `16px` (`text-base`) | `600` (SemiBold) | `1.4` |
| **Body Text** | `16px` (`text-base`) / `14px` (`text-sm`) | `400` (Regular) | `1.65` |
| **Caption / Badge / Meta** | `12px` (`text-xs`) | `500` (Medium) | `1.4` |

### 8.4. Komponen, Bentuk & Ikonografi (Shadcn UI)
* **Border Radius:** Konsisten menggunakan sudut membulat lembut untuk kesan organik:
  * Kartu & Modal: `rounded-xl` (`12px`) atau `rounded-2xl` (`16px`).
  * Tombol & Input Form: `rounded-lg` (`8px`).
  * *Badge* & Filter *Pill*: `rounded-full`.
* **Elevation & Shadow:** Minimalis (*flat-modern*). Gunakan `border border-stone-200` dengan `shadow-sm` pada kartu, dan tingkatkan ke `shadow-md` dengan transisi halus (`transition-all duration-200`) saat di-*hover*.
* **Ikonografi:** Menggunakan **Lucide React** secara konsisten dengan ketebalan garis `strokeWidth={1.75}` agar terlihat bersih dan seimbang.
* **Pembeda Visual 2 Tipe Dokumentasi:**
  * **Dokumentasi Resmi:** *Badge* solid `bg-emerald-700 text-white` dengan ikon `ShieldCheck` bertuliskan **"Resmi Pengelola"**.
  * **Postingan Pengunjung:** *Badge* lembut `bg-amber-100 text-amber-800 border border-amber-300` dengan ikon `Camera` bertuliskan **"Kontribusi Pengunjung"**, disertai nama & asal kontributor.

### 8.5. Tata Letak (*Layout*) & Aksesibilitas Lapangan
* **Grid Sistem:** Kontainer utama `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. Galeri menggunakan *grid* responsif (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`) dengan rasio aspek foto konsisten (`aspect-[4/3] object-cover`).
* **Optimasi Penggunaan di Lapangan (*Outdoor Mobile-First*):**
  * Kontras teks minimal memenuhi standar **WCAG AA (4.5:1)** agar tetap terbaca di bawah sinar matahari terik saat wisatawan membuka peta di sawah.
  * Ukuran tombol interaktif (*touch target*) minimal `44px × 44px` (`h-11`), terutama untuk tombol **"Sumbang Dokumentasi"** dan tombol filter peta.
* **Kelengkapan UI States:**
  * **Loading State:** Tombol submit menampilkan *spinner* (`Loader2 animate-spin`) dan berstatus `disabled` saat `processing === true` (dari `useForm`).
  * **Empty State:** Jika suatu kawasan belum memiliki postingan pengunjung, tampilkan ilustrasi ikon kamera dengan pesan: *"Belum ada dokumentasi dari pengunjung. Jadilah yang pertama membagikan momenmu di sini!"* disertai tombol **"Sumbang Dokumentasi"**.
  * **Validation Error State:** Pesan error dari Laravel `FormRequest` tampil jelas di bawah masing-masing *input field* dengan warna `text-rose-600 text-xs mt-1`.

---

## 9. Roadmap Pengerjaan MVP (Target 7 Hari)

| Hari | Fokus Pengerjaan | Luaran / Deliverable |
| :--- | :--- | :--- |
| **Hari 1** | Setup & Database | Inisialisasi proyek **BaliSubak.id** (Laravel + Inertia + React + Shadcn UI + Leaflet); konfigurasi *Design Tokens* warna & font di Tailwind; buat seluruh *Migration*, *Model* + Relasi, dan *Seeder* awal (1–2 kawasan Subak: Jatiluwih / Mengwi). |
| **Hari 2** | Panel Admin Inti | Bangun `AdminLayout`, Autentikasi Admin, serta CRUD Kawasan Subak, Titik Edukasi, dan Dokumentasi Resmi. |
| **Hari 3** | Halaman Publik & Peta | Bangun `PublicLayout`, `Home.jsx`, `ExploreMap.jsx` (Leaflet + *custom marker* berwarna sesuai kategori + filter), dan `EthicsGuide.jsx`. |
| **Hari 4** | Detail Subak & 2 Tipe Galeri | Bangun `SubakDetail.jsx` dengan 2 Tab (*Resmi* vs. *Pengunjung*), `Gallery.jsx`, dan `LightboxModal.jsx`. |
| **Hari 5** | Fitur Postingan & Notifikasi Admin | Bangun `VisitorPostModal.jsx` (Auto-Publish), `VisitorPostController` + `throttle`, `NotificationBell.jsx` (Shared Props), dan halaman *Post-Moderation* Admin. |
| **Hari 6** | Pengisian Data & Pengujian | Input foto dokumentasi nyata/sampel, uji alur *end-to-end* (unggah dari HP -> langsung tampil -> notifikasi masuk di Admin -> moderasi), perbaiki bug responsif & kontras warna. |
| **Hari 7** | Finalisasi & Laporan THK | *Build* produksi (`npm run build`), tangkapan layar aplikasi, serta penyusunan laporan/artikel ilmiah tugas Tri Hita Karana. |

---

## 10. Hasil yang Diharapkan & Evaluasi Akademik

1. **Luaran Teknis:** Aplikasi web **BaliSubak.id** yang fungsional berbasis Laravel + Inertia.js + React + Shadcn UI + Leaflet untuk memetakan kawasan ekowisata Subak, menyajikan dokumentasi resmi & postingan pengunjung secara *real-time*, serta dilengkapi sistem notifikasi *post-moderation* di panel Admin.
2. **Pencapaian Nilai Tri Hita Karana:**
   * **Palemahan:** Tersajinya informasi spasial titik irigasi, ekosistem sawah, dan panduan pelestarian lingkungan secara visual.
   * **Pawongan:** Terciptanya interaksi dua arah antara pengelola lokal (*pekaseh*/Pokdarwis) dan wisatawan melalui kontribusi dokumentasi bersama, etika kunjungan, dan umpan balik.
3. **Evaluasi Kegunaan (*Usability Testing*):** Sistem siap diuji menggunakan kuesioner *System Usability Scale (SUS)* atau skala Likert kepada responden (mahasiswa/wisatawan) untuk mengukur kemudahan navigasi peta, kejelasan perbedaan dokumentasi resmi vs. pengunjung, serta kemudahan fitur unggah dokumentasi di lapangan.
