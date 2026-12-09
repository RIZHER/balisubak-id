# 04 · Backend: Routing, Controllers, Form Requests & Services

Dokumen ini merinci seluruh kontrak *endpoint*, tanggung jawab tiap *Controller*, aturan validasi *Form Request*, layanan optimasi gambar (`ImageOptimizationService`), dan proxy geocoding Nominatim (`GeocodeController`).

---

## 1. Peta Lengkap Routing (`routes/web.php` & `routes/auth.php`)

### 1.1. Public Routes (Tanpa Autentikasi)
| Method | URI | Route Name | Middleware | Controller & Action | Respon |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | `public.home` | `web` | `Public\HomeController@index` | Inertia `Public/Home` |
| `GET` | `/peta` | `public.map` | `web` | `Public\MapController@index` | Inertia `Public/ExploreMap` |
| `GET` | `/subak/{slug}` | `public.subak.show` | `web` | `Public\SubakController@show` | Inertia `Public/SubakDetail` |
| `GET` | `/galeri` | `public.gallery` | `web` | `Public\GalleryController@index` | Inertia `Public/Gallery` |
| `GET` | `/etika-kunjungan` | `public.ethics` | `web` | `Public\EthicsController@index` | Inertia `Public/EthicsGuide` |
| `POST` | `/kontribusi-foto` | `public.visitor-posts.store` | `web`, `throttle:5,1` | `Public\VisitorPostController@store` | `back()->with('success', ...)` |
| `POST` | `/umpan-balik` | `public.feedbacks.store` | `web`, `throttle:5,1` | `Public\FeedbackController@store` | `back()->with('success', ...)` |

### 1.2. Admin Routes (`prefix: /admin`, `name: admin.`, `middleware: ['auth']`)
| Method | URI | Route Name | Controller & Action | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/dashboard` | `dashboard` | Closure | Redirect ke `admin.dashboard` |
| `GET` | `/admin/dashboard` | `admin.dashboard` | `Admin\DashboardController@index` | Statistik & 5 postingan pengunjung terbaru |
| `GET` | `/admin/geocode` | `admin.geocode` | `Admin\GeocodeController@search` *(+ `throttle:30,1`)* | Proxy pencarian jalan/tempat OpenStreetMap Nominatim (JSON) |
| `GET` | `/admin/subak` | `admin.subak.index` | `Admin\SubakAreaController@index` | Daftar Kawasan Subak + search |
| `GET` | `/admin/subak/create` | `admin.subak.create` | `Admin\SubakAreaController@create` | Form tambah Subak |
| `POST` | `/admin/subak` | `admin.subak.store` | `Admin\SubakAreaController@store` | Simpan Subak + konversi cover WebP |
| `GET` | `/admin/subak/{subakArea}/edit` | `admin.subak.edit` | `Admin\SubakAreaController@edit` | Form edit Subak |
| `PUT/PATCH` | `/admin/subak/{subakArea}` | `admin.subak.update` | `Admin\SubakAreaController@update` | Update Subak + ganti cover lama |
| `DELETE` | `/admin/subak/{subakArea}` | `admin.subak.destroy` | `Admin\SubakAreaController@destroy` | Hapus Subak + hapus cover lokal |
| `RESOURCE` | `/admin/titik-edukasi` | `admin.titik-edukasi.*` | `Admin\EducationPointController` *(param: `educationPoint`, except `show`)* | CRUD Titik Edukasi / POI + thumbnail WebP |
| `RESOURCE` | `/admin/galeri-resmi` | `admin.galeri-resmi.*` | `Admin\OfficialGalleryController` *(param: `visualGallery`, except `show`)* | CRUD Dokumentasi Resmi multi-foto (1–10 foto WebP) |
| `GET` | `/admin/postingan-pengunjung` | `admin.postingan-pengunjung.index` | `Admin\VisitorPostModerationController@index` | Daftar & filter post-moderation |
| `PATCH` | `/admin/postingan-pengunjung/{gallery}/review` | `admin.postingan-pengunjung.review` | `Admin\VisitorPostModerationController@markReviewed` | Set `is_reviewed = true` |
| `PATCH` | `/admin/postingan-pengunjung/{gallery}/toggle-status` | `admin.postingan-pengunjung.toggle-status` | `Admin\VisitorPostModerationController@toggleStatus` | Toggle `published` ↔ `hidden` (+ `is_reviewed = true`) |
| `DELETE` | `/admin/postingan-pengunjung/{gallery}` | `admin.postingan-pengunjung.destroy` | `Admin\VisitorPostModerationController@destroy` | Hapus permanen DB + seluruh file WebP terkait |
| `GET` | `/admin/umpan-balik` | `admin.umpan-balik.index` | `Admin\FeedbackModerationController@index` | Daftar & filter umpan balik |
| `PATCH` | `/admin/umpan-balik/{feedback}/review` | `admin.umpan-balik.review` | `Admin\FeedbackModerationController@markReviewed` | Set `is_reviewed = true` |
| `PATCH` | `/admin/umpan-balik/{feedback}/toggle-visibility` | `admin.umpan-balik.toggle-visibility` | `Admin\FeedbackModerationController@toggleVisibility` | Toggle `is_visible` (+ `is_reviewed = true`) |
| `DELETE` | `/admin/umpan-balik/{feedback}` | `admin.umpan-balik.destroy` | `Admin\FeedbackModerationController@destroy` | Hapus umpan balik |

### 1.3. Auth & Profile Routes (`routes/auth.php`, `routes/web.php`)
- `GET/POST /login`, `POST /logout`, `GET/POST /forgot-password`, `GET/POST /reset-password`, `verify-email`, `confirm-password`, `PUT /password`, `GET/PATCH/DELETE /profile`.
- **Registrasi publik (`/register`) sengaja dinonaktifkan** (mengembalikan `404`).

---

## 2. Analisis Mendalam Controller

### 2.1. Public Controllers (`app/Http/Controllers/Public/`)

1. **`HomeController@index`**
   - Memuat `featuredSubaks` (`published()`) dengan `withCount(['educationPoints', 'visibleFeedbacks'])` dan `withAvg('visibleFeedbacks', 'rating')`.
   - Menghitung 4 statistik real-time (`subakCount`, `educationPointCount`, `officialGalleryCount`, `visitorPostCount`) yang hanya mencakup kawasan/item `published`.
2. **`MapController@index`**
   - Memuat semua `subakAreas` (`published()`) beserta `trekking_route` & `conservation_zone`.
   - Memuat semua `educationPoints` milik kawasan yang `published()`, lengkap dengan relasi `subakArea:id,name,slug,regency,district`, jumlah & rata-rata rating `visibleFeedbacks`.
3. **`SubakController@show($slug)`**
   - Mengambil `SubakArea::published()->where('slug', $slug)->firstOrFail()` (kawasan draf otomatis `404`).
   - Eager loading: `educationPoints` (dengan count & avg rating), `officialGalleries` (+ `educationPoint`, `images`), `visitorPosts` (+ `educationPoint`, `images`), dan `visibleFeedbacks` (+ `educationPoint`).
4. **`GalleryController@index(Request $request)`**
   - Query filter melalui query string: `?subak=...&category=...&source=...` (nilai default `'all'`).
   - Hanya mengambil `VisualGallery::published()` milik `subakArea` yang `published()`.
   - Mengirim juga daftar `subakAreas` dan `educationPoints` agar modal *"Sumbang Dokumentasi"* di halaman `/galeri` bisa memilih kawasan & titik edukasi secara dinamis.
5. **`EthicsController@index`**
   - Merender halaman statis terstruktur `Public/EthicsGuide`.
6. **`VisitorPostController@store(StoreVisitorPostRequest $request)`**
   - Mengoptimalkan seluruh file `images[]` (1–8 foto) menjadi WebP 85% di direktori `galleries/visitor`.
   - Membuat 1 record `VisualGallery` (`source_type = 'visitor'`, `status = 'published'`, `is_reviewed = false`, `image_path = $storedPaths[0]`).
   - Menyimpan seluruh path foto ke `visual_gallery_images` dengan `sort_order` berurutan `0..N-1`.
   - **Auto-Publish:** Mengembalikan `back()->with('success', ...)` sehingga Inertia langsung me-reload props dan foto tampil di paling atas.
7. **`FeedbackController@store(StoreFeedbackRequest $request)`**
   - Menyimpan `VisitorFeedback` dengan `is_visible = true`, `is_reviewed = false`, dan `education_point_id` opsional (`! empty(...) ? ... : null`).

### 2.2. Admin Controllers (`app/Http/Controllers/Admin/`)

1. **`DashboardController@index`**
   - Mengirim 6 metrik statistik keseluruhan (`subakCount`, `educationPointCount`, `officialGalleryCount`, `visitorPostCount`, `unreviewedPostsCount`, `unreviewedFeedbacksCount`) dan 5 `recentVisitorPosts` (diurutkan `is_reviewed ASC`, lalu `latest()`).
2. **`SubakAreaController`**
   - **Auto-Slug Unik:** Jika `slug` kosong, dibuat dari `Str::slug($name)` dengan penomoran otomatis (`-1`, `-2`, ...) bila terjadi tabrakan.
   - **JSON Spasial:** Mendekode `trekking_route` & `conservation_zone` dari string JSON ke array sebelum disimpan ke kolom JSON MySQL. Pada `update()`, field hanya ditimpa jika `$request->has(...)` bernilai `true` (aman untuk partial update).
   - **Cover WebP:** Disimpan di `subak-covers/`; saat update cover baru atau delete kawasan, file lokal lama otomatis dihapus via `ImageOptimizationService::deleteLocal()`.
3. **`EducationPointController`**
   - Mendukung filter `search`, `subak_area_id`, dan `category` pada `index()`.
   - Mengirim `subakAreas` lengkap dengan `latitude` & `longitude` pada `create()` dan `edit()` agar peta mini otomatis berpusat di kawasan Subak yang dipilih.
   - Thumbnail dikonversi ke WebP 85% di `education-points/`.
4. **`OfficialGalleryController`**
   - Selalu memeriksa `abort_if($visualGallery->source_type !== 'official', 404)` pada `edit`, `update`, `destroy` agar tidak bisa menyalahgunakan endpoint untuk mengedit postingan pengunjung.
   - **Multi-Foto Update:** Mendukung penghapusan foto spesifik (`removed_image_ids[]`) sekaligus penambahan foto baru (`images[]`), lalu menyinkronkan ulang `visual_galleries.image_path` dengan foto urutan pertama yang tersisa.
   - **Delete Bersih:** Menghapus seluruh file fisik milik relasi `images` maupun `image_path` sebelum menghapus record DB.
5. **`VisitorPostModerationController`**
   - Memeriksa `abort_if($gallery->source_type !== 'visitor', 404)`.
   - Menyediakan tab hitungan (`counts`: `all`, `unreviewed`, `reviewed`, `hidden`) dan filter `search`, `subak_area_id`, `status`.
   - Aksi `toggleStatus` sekaligus menandai `is_reviewed = true` sehingga item tidak lagi menggantung di notifikasi lonceng.
   - Aksi `destroy` menghapus seluruh file lokal dari `images` + `image_path`.
6. **`FeedbackModerationController`**
   - Menyediakan `counts` (`all`, `unreviewed`, `visible`, `hidden`), `markReviewed`, `toggleVisibility` (juga set `is_reviewed = true`), dan `destroy`.
7. **`GeocodeController@search`**
   - Endpoint JSON khusus Admin (`GET /admin/geocode?q=...`).
   - Minimal 2 karakter; hasil di-cache selama **10 menit** dengan kunci `geocode:nominatim:{md5(strtolower(q))}`.
   - Memanggil API publik OpenStreetMap Nominatim (`https://nominatim.openstreetmap.org/search`) dengan:
     - `User-Agent: BaliSubak.id/1.0 (https://balisubak.id)`
     - `countrycodes=id`, `viewbox=114.43,-8.05,115.72,-8.85` (prioritas wilayah Pulau Bali, `bounded=0` agar tetap fleksibel), `limit=6`, `timeout=8s`.
   - Jika Nominatim gagal/timeout, mengembalikan HTTP `503` dengan pesan ramah JSON tanpa menimbulkan 500 error.

---

## 3. Matriks Validasi Form Request (`app/Http/Requests/`)

Seluruh Form Request memiliki pesan validasi kustom dalam **Bahasa Indonesia**.

| Form Request | `authorize()` | Aturan Validasi Kunci |
| :--- | :--- | :--- |
| **`StoreSubakAreaRequest`** | `(bool) $this->user()` | `name` (`required\|max:255`), `slug` (`nullable\|regex:/^[a-z0-9-]+$/\|unique:subak_areas,slug` ignore current), `regency`/`district` (`required\|max:100`), `summary` (`max:2000`), `palemahan_info`/`pawongan_info` (`max:5000`), `latitude` (`between:-90,90`), `longitude` (`between:-180,180`), `trekking_route`/`conservation_zone` (`nullable\|json`), `cover_image` (`nullable\|image\|mimes:jpeg,png,jpg,webp\|max:10240`), `is_published` (`boolean`). |
| **`StoreEducationPointRequest`** | `(bool) $this->user()` | `subak_area_id` (`required\|exists:subak_areas,id`), `name` (`required\|max:255`), `category` (`in:irigasi,trekking,edukasi,spot_foto,budaya`), `description` (`required\|max:3000`), `visitor_ethics` (`nullable\|max:2000`), `latitude`/`longitude` (`numeric\|between`), `thumbnail` (`nullable\|image\|mimes:jpeg,png,jpg,webp\|max:10240`). |
| **`StoreOfficialGalleryRequest`** | `(bool) $this->user()` | `subak_area_id` (`exists`), `education_point_id` (`nullable\|exists`), `title` (`max:255`), `caption` (`max:2000`), `category` (`in:lanskap,irigasi,aktivitas_petani,ekosistem`), `contributor_name` (`max:150`), `captured_at` (`nullable\|date`), `images` (`required` saat create, `nullable` saat update, `array\|min:1\|max:10`), `images.*` (`image\|mimes:jpeg,png,jpg,webp\|max:10240`), `removed_image_ids.*` (`exists:visual_gallery_images,id`). **Custom `withValidator`:** menolak update bila seluruh foto lama dihapus tanpa menyisakan minimal 1 foto (lama atau baru). |
| **`StoreVisitorPostRequest`** | `true` (Publik) | `subak_area_id` (`required\|exists`), `education_point_id` (`nullable\|exists`), `title` (`max:255`), `caption` (`max:1500`), `category` (`in:GALLERY_CATEGORIES`), `contributor_name` (`max:150`), `contributor_origin` (`nullable\|max:150`), `images` (`required\|array\|min:1\|max:8`), `images.*` (`required\|image\|mimes:jpeg,png,jpg,webp\|max:10240`). |
| **`StoreFeedbackRequest`** | `true` (Publik) | `subak_area_id` (`required\|exists`), `education_point_id` (`nullable\|exists`), `visitor_name` (`max:150`), `origin` (`nullable\|max:150`), `message` (`max:2000`), `rating` (`required\|integer\|min:1\|max:5`). |

---

## 4. Pipeline Media: `ImageOptimizationService`

Lokasi: `app/Services/ImageOptimizationService.php`

### Cara Kerja
1. **Deteksi Driver Otomatis:** Menggunakan `ImagickDriver` jika ekstensi PHP `imagick` aktif, atau otomatis *fallback* ke `GdDriver`.
2. **Alur `storeAsWebp(UploadedFile $file, string $directory, int $quality = 85, int $maxDimension = 2048)`:**
   - Menghasilkan nama unik berbasis ULID: `{directory}/{ulid_base32}.webp`.
   - Memanggil API **Intervention Image v4**:
     ```php
     $this->manager
         ->decodePath($file->getRealPath())
         ->orient()
         ->scaleDown(width: $maxDimension, height: $maxDimension)
         ->encode(new WebpEncoder(quality: $quality, strip: true));
     ```
   - `orient()`: memperbaiki foto kamera HP yang miring akibat metadata orientasi EXIF.
   - `scaleDown(2048, 2048)`: memperkecil proporsional hanya jika sisi gambar melebihi 2048px (gambar kecil tidak di-*upscale*).
   - `WebpEncoder(quality: 85, strip: true)`: mengompresi ke WebP 85% sambil menghapus seluruh metadata EXIF/ICC.
   - Menyimpan hasilnya ke `Storage::disk('public')`.
3. **Alur `deleteLocal(?string $path)`:**
   - Aman terhadap URL eksternal (Unsplash/CDN): hanya menghapus file di disk `public` jika `$path` **tidak** diawali `http://`, `https://`, atau `/`.
