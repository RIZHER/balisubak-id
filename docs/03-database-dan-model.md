# 03 · Database, Skema Tabel, Eloquent Models & Seeder

Dokumen ini mendokumentasikan struktur database aktual, relasi antar-tabel, indeks performa, definisi lengkap Eloquent Model (`fillable`, `casts`, `appends`, `scopes`, `relations`), serta data sampel dari `SubakSeeder`.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users {
        bigint id PK
        string name
        string email UK
        string password
        enum role "admin | editor"
        timestamp email_verified_at
        string remember_token
        timestamp created_at
        timestamp updated_at
    }

    subak_areas {
        bigint id PK
        string name
        string slug UK
        string regency
        string district
        text summary
        text palemahan_info
        text pawongan_info
        decimal latitude "10,7"
        decimal longitude "10,7"
        json trekking_route "nullable [[lat,lng],...]"
        json conservation_zone "nullable [[lat,lng],...]"
        string cover_image "nullable"
        boolean is_published "index, default true"
        timestamp created_at
        timestamp updated_at
    }

    education_points {
        bigint id PK
        bigint subak_area_id FK "CASCADE"
        string name
        enum category "irigasi|trekking|edukasi|spot_foto|budaya"
        text description
        text visitor_ethics "nullable"
        decimal latitude "10,7"
        decimal longitude "10,7"
        string thumbnail "nullable"
        timestamp created_at
        timestamp updated_at
    }

    visual_galleries {
        bigint id PK
        bigint subak_area_id FK "CASCADE"
        bigint education_point_id FK "nullable, SET NULL"
        enum source_type "official | visitor (index)"
        string title
        text caption
        enum category "lanskap|irigasi|aktivitas_petani|ekosistem (index)"
        string image_path
        string contributor_name
        string contributor_origin "nullable"
        date captured_at "nullable"
        enum status "published | hidden (index)"
        boolean is_reviewed "index, default false"
        timestamp created_at
        timestamp updated_at
    }

    visual_gallery_images {
        bigint id PK
        bigint visual_gallery_id FK "CASCADE"
        string image_path
        smallint sort_order "unsigned, default 0"
        timestamp created_at
        timestamp updated_at
    }

    visitor_feedbacks {
        bigint id PK
        bigint subak_area_id FK "CASCADE"
        bigint education_point_id FK "nullable, SET NULL"
        string visitor_name
        string origin "nullable"
        text message
        tinyint rating "unsigned, default 5"
        boolean is_visible "index, default true"
        boolean is_reviewed "index, default false"
        timestamp created_at
        timestamp updated_at
    }

    subak_areas ||--o{ education_points : "hasMany (CASCADE)"
    subak_areas ||--o{ visual_galleries : "hasMany (CASCADE)"
    subak_areas ||--o{ visitor_feedbacks : "hasMany (CASCADE)"
    education_points ||--o{ visual_galleries : "hasMany (SET NULL)"
    education_points ||--o{ visitor_feedbacks : "hasMany (SET NULL)"
    visual_galleries ||--o{ visual_gallery_images : "hasMany (CASCADE)"
```

---

## 2. Daftar Migrasi (`database/migrations/`)

Urutan eksekusi migrasi proyek:

1. `0001_01_01_000000_create_users_table.php` — Tabel `users`, `password_reset_tokens`, `sessions`.
2. `0001_01_01_000001_create_cache_table.php` — Tabel `cache`, `cache_locks` (dipakai juga oleh cache Nominatim `GeocodeController`).
3. `0001_01_01_000002_create_jobs_table.php` — Tabel `jobs`, `job_batches`, `failed_jobs`.
4. `2026_12_08_065810_add_role_to_users_table.php` — Menambahkan kolom `role` (`enum('admin', 'editor')`, default `'admin'`) pada `users`.
5. `2026_12_08_065815_create_subak_areas_table.php` — Membuat tabel `subak_areas` termasuk kolom JSON `trekking_route` dan `conservation_zone`.
6. `2026_12_08_065831_create_education_points_table.php` — Membuat tabel `education_points`.
7. `2026_12_08_065838_create_visual_galleries_table.php` — Membuat tabel `visual_galleries`.
8. `2026_12_08_065843_create_visitor_feedback_table.php` — Membuat tabel `visitor_feedbacks` (termasuk `education_point_id`).
9. `2026_12_08_133000_create_visual_gallery_images_table.php` — Membuat tabel `visual_gallery_images` untuk mendukung multi-foto per postingan/dokumentasi.

---

## 3. Spesifikasi Detail Tabel & Aturan Integritas

### 3.1. `subak_areas`
- **Unique Key:** `slug`
- **Index:** `is_published`
- **Format JSON Spasial:**
  - `trekking_route`: Array pasangan koordinat `[latitude, longitude]` membentuk *Polyline* (minimal 2 titik untuk dirender di peta). Contoh: `[[-8.3698, 115.1286], [-8.3687, 115.1311]]`.
  - `conservation_zone`: Array pasangan koordinat `[latitude, longitude]` membentuk *Polygon* (minimal 3 titik untuk dirender di peta).
- **Cascade Rule:** Menghapus `subak_areas` otomatis menghapus `education_points`, `visual_galleries` (beserta `visual_gallery_images`), dan `visitor_feedbacks` terkait di level database. *(Catatan: file fisik foto anak belum dihapus otomatis saat delete subak, hanya `cover_image` subak — perhatikan ini saat pengembangan fitur cleanup massal).*

### 3.2. `education_points`
- **Foreign Key:** `subak_area_id -> subak_areas.id` (`ON DELETE CASCADE`)
- **Enum `category` (Indexed):** `irigasi`, `trekking`, `edukasi`, `spot_foto`, `budaya`.
- **Null-safe Downstream:** Jika suatu titik edukasi dihapus, `visual_galleries.education_point_id` dan `visitor_feedbacks.education_point_id` otomatis diset `NULL` (`nullOnDelete()`), sehingga galeri dan ulasan tidak ikut hilang.

### 3.3. `visual_galleries` & `visual_gallery_images`
- **Arsitektur Multi-Foto:**
  - Setiap postingan (baik `official` maupun `visitor`) memiliki 1 baris induk di `visual_galleries` dan 1..N baris foto di `visual_gallery_images` (diurutkan berdasarkan `sort_order ASC, id ASC`).
  - Kolom `visual_galleries.image_path` selalu disinkronkan dengan foto pertama (`sort_order` terkecil) sebagai **cover cepat** untuk tabel, kartu, dan dropdown notifikasi.
- **Enum `source_type` (Indexed):** `official` | `visitor`.
- **Enum `category` (Indexed):** `lanskap` | `irigasi` | `aktivitas_petani` | `ekosistem`.
- **Enum `status` (Indexed):** `published` | `hidden` (default `'published'` untuk *auto-publish*).
- **Kolom `is_reviewed` (Indexed):** `true` untuk dokumentasi `official`; `false` untuk postingan `visitor` baru hingga ditinjau Admin.

### 3.4. `visitor_feedbacks`
- **Nama Tabel Eksplisit:** Di Model `VisitorFeedback` wajib ditetapkan `protected $table = 'visitor_feedbacks';` (karena pluralisasi standar Laravel untuk kata *feedback* tidak otomatis menambahkan `s`).
- **Foreign Keys:**
  - `subak_area_id -> subak_areas.id` (`CASCADE`)
  - `education_point_id -> education_points.id` (`NULLABLE`, `SET NULL`)
- **Rating:** `unsignedTinyInteger` (nilai 1–5, default 5).
- **Flags (Indexed):** `is_visible` (default `true`), `is_reviewed` (default `false`).

---

## 4. Referensi Eloquent Models (`app/Models/`)

### 4.1. `User` (`app/Models/User.php`)
- **PHP Attributes (Laravel 13 style):** `#[Fillable(['name', 'email', 'password', 'role'])]`, `#[Hidden(['password', 'remember_token'])]`.
- **Casts:** `email_verified_at => 'datetime'`, `password => 'hashed'`.
- **Helper Method:** `isAdmin(): bool` → mengembalikan `$this->role === 'admin'`.

### 4.2. `SubakArea` (`app/Models/SubakArea.php`)
- **Casts:** `latitude => 'float'`, `longitude => 'float'`, `trekking_route => 'array'`, `conservation_zone => 'array'`, `is_published => 'boolean'`.
- **Appends / Accessors:**
  - `cover_image_url`: Mengembalikan URL penuh; jika `cover_image` diawali `http://`, `https://`, atau `/` dikembalikan langsung, selain itu dibungkus `Storage::disk('public')->url(...)`.
- **Relasi:**
  - `educationPoints()` (`HasMany`)
  - `visualGalleries()` (`HasMany` semua galeri)
  - `officialGalleries()` (`HasMany` terfilter `source_type = 'official'` & `status = 'published'`)
  - `visitorPosts()` (`HasMany` terfilter `source_type = 'visitor'` & `status = 'published'`)
  - `visitorFeedbacks()` (`HasMany` semua umpan balik)
  - `visibleFeedbacks()` (`HasMany` terfilter `is_visible = true`)
- **Scope:** `scopePublished()` → `where('is_published', true)`.

### 4.3. `EducationPoint` (`app/Models/EducationPoint.php`)
- **Konstanta:** `CATEGORIES = ['irigasi', 'trekking', 'edukasi', 'spot_foto', 'budaya']`.
- **Casts:** `latitude => 'float'`, `longitude => 'float'`.
- **Appends / Accessors:** `thumbnail_url` (mendukung URL eksternal & path disk `public`).
- **Relasi:** `subakArea()`, `visualGalleries()`, `visitorFeedbacks()`, `visibleFeedbacks()`.

### 4.4. `VisualGallery` (`app/Models/VisualGallery.php`)
- **Konstanta:** `CATEGORIES = ['lanskap', 'irigasi', 'aktivitas_petani', 'ekosistem']`.
- **Default Eager Loading:** `protected $with = ['images'];` → menjamin relasi `images` selalu ter-load sehingga `all_image_urls` konsisten di seluruh endpoint (termasuk Lightbox & Admin).
- **Casts:** `captured_at => 'date:Y-m-d'`, `is_reviewed => 'boolean'`.
- **Appends / Accessors:**
  - `image_url`: Mengambil `image_path` (atau fallback ke foto pertama pada relasi `images`) lalu mengubahnya ke URL valid.
  - `all_image_urls`: Array string seluruh URL foto dari relasi `images` (urut `sort_order`, `id`); fallback ke `[$this->image_url]` jika `images` kosong.
- **Relasi:** `subakArea()`, `educationPoint()`, `images()` (`orderBy('sort_order')->orderBy('id')`).
- **Scopes:** `scopePublished()`, `scopeOfficial()`, `scopeVisitor()`, `scopeUnreviewed()`.

### 4.5. `VisualGalleryImage` (`app/Models/VisualGalleryImage.php`)
- **Fillable:** `visual_gallery_id`, `image_path`, `sort_order`.
- **Casts:** `sort_order => 'integer'`.
- **Appends / Accessors:** `image_url`.
- **Relasi:** `visualGallery()`.

### 4.6. `VisitorFeedback` (`app/Models/VisitorFeedback.php`)
- **Table:** `protected $table = 'visitor_feedbacks';`
- **Casts:** `rating => 'integer'`, `is_visible => 'boolean'`, `is_reviewed => 'boolean'`.
- **Relasi:** `subakArea()`, `educationPoint()`.
- **Scopes:** `scopeVisible()`, `scopeUnreviewed()`.

---

## 5. Data Seeder (`database/seeders/SubakSeeder.php`)

Dipanggil oleh `DatabaseSeeder.php` saat menjalankan `php artisan db:seed` atau `php artisan migrate:fresh --seed`.

Ringkasan data awal yang dihasilkan:
- **1 Akun Admin Seeder (Pengembangan Lokal):** Role `'admin'` (*Pekaseh Jatiluwih*). Kredensial awal dikelola di `database/seeders/SubakSeeder.php` — jangan gunakan kredensial default ini di lingkungan *production*.
- **2 Kawasan Subak:**
  1. `Subak Jatiluwih` (`slug: jatiluwih`, Tabanan — Penebel), lengkap dengan 6 titik `trekking_route` & 5 sudut `conservation_zone`.
  2. `Kawasan Subak Mengwi` (`slug: mengwi`, Badung — Mengwi), lengkap dengan 5 titik `trekking_route` & 4 sudut `conservation_zone`.
- **8 Titik Edukasi (POI):** 5 titik di Jatiluwih (*Temuku Aya*, *Jalur Trekking Terasering*, *Titik Edukasi Padi Merah*, *Panorama Terasering Batukaru*, *Area Budaya Pura Bedugul*) dan 3 titik di Mengwi (*Empelan & Telabah Mengwi*, *Jalur Sawah Desa Mengwi*, *Bale Subak & Ruang Komunitas*) mencakup seluruh 5 kategori.
- **12 Entri Galeri Multi-Foto** (tersinkronisasi 1:1 antara `visual_galleries` dan `visual_gallery_images` dengan variasi 1–7 foto per entri):
  - **6 Dokumentasi Resmi (`official`)** — semua `published`, `is_reviewed = true`.
  - **6 Postingan Pengunjung (`visitor`)** — **5 belum ditinjau** (`published`, `is_reviewed = false`) + **1 disembunyikan** (`hidden`, `is_reviewed = true`).
- **4 Umpan Balik Buku Tamu:** **3 belum ditinjau** + **1 sudah ditinjau** (total awal notifikasi di Lonceng Admin = `5 + 3 = 8`).
