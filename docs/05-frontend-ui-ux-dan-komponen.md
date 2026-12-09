# 05 · Frontend: Design System, Halaman & Komponen Kritis

Dokumen ini menjelaskan arsitektur UI/UX **BaliSubak.id**, konfigurasi Tailwind v3 + Shadcn UI, struktur halaman Publik & Admin (Desktop + Mobile), serta detail teknis komponen kritis (Peta, Lightbox, Upload WebP Browser, Error Modal).

---

## 1. Design System & Styling

### 1.1. Konsep Visual & Token Warna
- **Konsep:** *Organic Eco-Minimalism & Editorial Heritage* — latar hangat *Warm Stone* (`stone-50`, `#FAFAF9`) dipadu hijau sawah *Hijau Padi Tua* (`emerald-700`, `#15803D`) dan aksen kultural *Emas Panen* (`amber-600`, `#D97706`).
- **CSS Variables (Tailwind v3 HSL Triplets):** Didefinisikan di `resources/css/app.css` (`:root` dan `.dark`) dan dipetakan di `tailwind.config.js`.
  - `--primary: 142 72% 29%` (`#15803D`)
  - `--background: 60 9% 98%` (`#FAFAF9`)
  - `--foreground: 20 14% 10%` (`#1C1917`)
  - `--destructive: 347 77% 50%` (`#E11D48`)
- **Tipografi (`resources/views/app.blade.php` & `tailwind.config.js`):**
  - `font-sans`: **Plus Jakarta Sans** (UI, form, tabel, label peta).
  - `font-serif`: **Lora** (Hero Headline, nama Kawasan Subak, judul editorial Lightbox).
- **Komponen Shadcn UI (`components.json` → `@/Components/ui`):**
  - 11 komponen terpasang: `badge`, `button`, `card`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `sonner`, `tabs`, `textarea`.

### 1.2. Konstanta & Formatter Terpusat (`resources/js/lib/constants.js`)
Semua label kategori, warna pin peta, daftar kabupaten Bali, dan pemformat tanggal/rating disimpan terpusat agar tidak terjadi duplikasi:
- `EDUCATION_CATEGORIES` (alias `EDUCATION_POINT_CATEGORIES`):
  - `irigasi` (`#0284C7`, `sky-600`)
  - `trekking` (`#16A34A`, `green-600`)
  - `edukasi` (`#D97706`, `amber-600`)
  - `spot_foto` (`#9333EA`, `purple-600`)
  - `budaya` (`#DC2626`, `red-600`)
- `GALLERY_CATEGORIES`: `lanskap`, `irigasi`, `aktivitas_petani`, `ekosistem`.
- `BALI_REGENCIES`: 9 kabupaten/kota di Bali (`Tabanan`, `Badung`, `Gianyar`, `Buleleng`, `Bangli`, `Karangasem`, `Klungkung`, `Jembrana`, `Denpasar`).
- `formatIndonesianDate(dateStr)` (alias `formatRelativeOrDate`): Mengembalikan *"Baru saja"*, *"X menit lalu"*, *"X jam lalu"*, atau tanggal singkat lokal `id-ID` (*"8 Nov 2026"*).
- `formatRating(avg)`: Mengembalikan angka rating dengan koma desimal Indonesia (*"4,8"*).

---

## 2. Layout & Navigasi

### 2.1. `PublicLayout.jsx`
- **Sticky Navbar (`h-[72px]`):** Logo `BrandLogo`, navigasi 4 tautan (`Beranda`, `Peta`, `Galeri`, `Etika Kunjungan`), dan CTA `Jelajahi Peta`. Di mobile (`< md`), bar navigasi kedua muncul horizontal di bawah header.
- **Footer Forest Green (`#143B27`):** Informasi Tri Hita Karana (*Pawongan* & *Palemahan*) dan tautan publik. **Sengaja tidak menampilkan link Login Admin** sesuai keputusan routing manual `/login`.
- **Flash Toast Listener:** `useEffect` memantau `usePage().props.flash` untuk memicu `toast.success` / `toast.error` (Sonner).

### 2.2. `AdminLayout.jsx` (Dual-Experience: Desktop Utuh + Mobile-First)
- **Desktop (`lg:` ke atas — Tidak Diubah):**
  - Sidebar kiri tetap (`lg:w-64 lg:fixed lg:inset-y-0`) berisi 6 menu utama + *badge* merah untuk `Postingan Pengunjung` & `Umpan Balik` + link ke situs publik.
  - Top navbar (`h-16`) dengan breadcrumb `Admin / {pageTitle}`, `NotificationBell`, dan dropdown profil + tombol Keluar.
- **Mobile & Tablet (`< lg`):**
  - Tombol hamburger membuka **Mobile Drawer Sidebar** (`w-72 max-w-[85vw]`).
  - **Sticky Bottom Navigation Bar (`grid-cols-6 h-16`)** di bagian bawah layar berisi **semua 6 menu utama** (`Beranda`, `Kawasan`, `Titik`, `Resmi`, `Postingan`, `Pesan`) lengkap dengan *badge* angka merah real-time (`9+` jika > 9).
  - Area `<main>` memiliki `pb-24 lg:pb-8` agar konten bawah tidak tertutup bottom navbar di HP.
- **Pola Responsif Halaman Tabel Admin:** Seluruh halaman daftar Admin (`SubakAreas/Index`, `EducationPoints/Index`, `OfficialGalleries/Index`, `VisitorPosts/Index`, `Feedbacks/Index`) memakai pola:
  - `md:hidden` → **Mobile Card List** dengan tombol aksi ramah jari (`h-9`/`h-10`).
  - `hidden md:block` → **Desktop Table** asli tetap utuh.

---

## 3. Peta Halaman (`resources/js/Pages/`)

### 3.1. Halaman Publik (`Pages/Public/`)
| Halaman | Route | Fitur Utama |
| :--- | :--- | :--- |
| `Home.jsx` | `/` | Hero lanskap, 4 kartu statistik dinamis, kartu filosofi *Palemahan* & *Pawongan*, daftar Kawasan Subak unggulan dengan rata-rata rating. |
| `ExploreMap.jsx` | `/peta` | Peta interaktif full-width (`SubakInteractiveMap`), filter kategori POI (5 kategori), pencarian kawasan/titik, tombol *toggle* layer **Jalur Trekking** & **Zona Konservasi**, daftar titik yang memicu `flyTo`. |
| `SubakDetail.jsx` | `/subak/{slug}` | Header kawasan, narasi terpisah *Palemahan* vs *Pawongan*, peta mini lokasi + jalur/zona + daftar POI beserta rating per titik, **Shadcn Tabs** (`Dokumentasi Resmi` vs `Postingan Pengunjung`), modal `VisitorPostModal` (*auto-publish*), `LightboxModal`, serta **Buku Tamu & Rating** (bisa memilih Titik Edukasi opsional). |
| `Gallery.jsx` | `/galeri` | Galeri global dengan filter URL (`subak`, `category`, `source`), tombol *"Sumbang Dokumentasi"*, grid `GalleryCard` (menampilkan indikator jumlah foto jika multi-foto), dan `LightboxModal`. |
| `EthicsGuide.jsx` | `/etika-kunjungan` | Panduan visual *Do's & Don'ts* berbasis *Pawongan* & *Palemahan* dengan kontras tinggi untuk dibaca di lapangan. |

### 3.2. Halaman Auth, Error & Admin (`Pages/Auth/`, `Pages/Error.jsx`, `Pages/Admin/`)
- `Auth/Login.jsx`: Desain *split-screen* editorial (foto lanskap Subak + form login email/password).
- `Error.jsx`: Halaman error ber-brand untuk status `403`, `404`, `500`, `503` (muncul saat `APP_DEBUG=false`).
- `Admin/Dashboard.jsx`: 6 kartu metrik + daftar cepat postingan pengunjung terbaru (dengan aksi cepat moderasi).
- `Admin/SubakAreas/{Index,Create,Edit,SubakAreaForm}.jsx`: CRUD Kawasan Subak dengan **gambar peta 3-mode + 2-way JSON editor**.
- `Admin/EducationPoints/{Index,Create,Edit,EducationPointForm}.jsx`: CRUD Titik Edukasi dengan **MiniLocationMap (klik, drag, GPS, cari jalan)**.
- `Admin/OfficialGalleries/{Index,Create,Edit,OfficialGalleryForm}.jsx`: CRUD Dokumentasi Resmi **multi-foto 1–10 foto** dengan penghapusan parsial foto lama + penambahan foto baru.
- `Admin/VisitorPosts/Index.jsx`: Tab filter status (`Semua`, `Belum Ditinjau`, `Sudah Ditinjau`, `Disembunyikan`), pratinjau Lightbox, aksi `Tandai Aman`, `Sembunyikan`/`Tampilkan`, dan `Hapus Permanen` (dengan `ConfirmDeleteDialog`).
- `Admin/Feedbacks/Index.jsx`: Moderasi Buku Tamu (`Tandai Dibaca`, `Sembunyikan`/`Tampilkan`, `Hapus`).

---

## 4. Spesifikasi Teknis Komponen Kritis

### 4.1. `SubakInteractiveMap.jsx` (Peta Publik)
Lokasi: `resources/js/Components/Map/SubakInteractiveMap.jsx`
- Menggunakan `MapContainer` (`react-leaflet@4`) dengan tile gratis OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`).
- **Helper `FlyToTarget`:** Menerima prop `focusTarget = { lat, lng, zoom }` untuk animasi `map.flyTo(...)` mulus saat user memilih kawasan/titik dari daftar samping.
- **Layer Spasial Opsional:**
  - `showConservation`: Merender `<Polygon>` hijau transparan dengan `<Tooltip sticky>` jika `conservation_zone.length >= 3`.
  - `showTrekking`: Merender `<Polyline>` hijau putus-putus (`dashArray: '8 6'`) dengan `<Tooltip sticky>` jika `trekking_route.length >= 2`.
- **Marker Kustom:** Menggunakan `createCategoryPinIcon(color, 30)` berbasis `L.divIcon` (tanpa bergantung pada gambar marker default Leaflet yang sering rusak saat bundling Vite).

### 4.2. `MiniLocationMap.jsx` & `SubakAreaForm.jsx` (Editor Spasial Admin)
Lokasi: `resources/js/Components/Map/MiniLocationMap.jsx` & `resources/js/Pages/Admin/SubakAreas/SubakAreaForm.jsx`

Props utama `MiniLocationMap`:
- `latitude`, `longitude`, `zoom`, `heightClass`
- `interactivePicker` (`boolean`): Mengaktifkan klik peta, drag pin utama, pencarian jalan (`/admin/geocode`), dan tombol GPS.
- `onCoordinateChange(lat, lng)`: Callback saat titik pusat berubah. **(Penting: selalu gunakan functional `setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))` pada Inertia `useForm` agar tidak terjadi race condition batching!)**
- `enableShapeDrawing` (`boolean`): Mengaktifkan 3 mode gambar khusus Kawasan Subak:
  1. `center` (**Titik Pusat**)
  2. `trekking` (**Jalur Trekking** — Polyline + *draggable numbered vertex markers* `#166534`)
  3. `conservation` (**Zona Konservasi** — Polygon + garis bantu saat 2 sudut + *draggable numbered vertex markers* `#D97706`)
- `trekkingRoute`, `conservationZone`, `onTrekkingRouteChange`, `onConservationZoneChange`
- **GPS Kontekstual (`handleUseGps`):** Menggunakan `navigator.geolocation.getCurrentPosition` (`enableHighAccuracy: true`, `timeout: 12000`) — di mode `center` mengubah titik pusat, di mode `trekking` menambah titik rute baru, dan di mode `conservation` menambah sudut poligon baru (sangat berguna bagi pekaseh yang merekam jalur langsung sambil berjalan di sawah).
- **Perbesar Peta (`expanded`):** Memperbesar tinggi peta ke `440px`/`500px` dan memanggil `map.invalidateSize()` via helper `InvalidateMapSize` agar tile Leaflet tidak abu-abu/terpotong.
- **Sinkronisasi 2 Arah Peta ↔ JSON (`SubakAreaForm.jsx`):**
  - `parseCoordinateList(raw)` memvalidasi string JSON secara *live* (`Array<[number, number]>`).
  - Klik/geser di peta langsung mengupdate `data.trekking_route` / `data.conservation_zone` (JSON string).
  - Mengedit/paste JSON pada panel *Mode Lanjutan (collapsible)* langsung merender perubahan di peta dan menyediakan tombol **Salin JSON** + peringatan jika syntax JSON belum valid.

### 4.3. `LightboxModal.jsx` (Pratinjau Multi-Foto & Fullscreen)
Lokasi: `resources/js/Components/Gallery/LightboxModal.jsx`
- **Sumber Foto Terisolasi:** Selalu membaca `item.all_image_urls` milik postingan yang sedang dibuka (tidak pernah mencampur dengan postingan lain sehingga counter `1 dari N foto` selalu akurat).
- **Stage Ukuran Pasti (Anti-Melompat & Anti-Potong):**
  - Wrapper grid desktop: `lg:grid lg:grid-cols-12 lg:grid-rows-1 lg:h-[640px] lg:max-h-[90vh]`.
  - Kolom foto kiri: `lg:h-full lg:min-h-0 lg:overflow-hidden`.
  - Frame foto utama: `aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-0` dengan `<img>` berkelas `absolute inset-0 h-full w-full object-cover`. Ini menjamin foto *portrait* setinggi apa pun **tidak pernah mendorong strip thumbnail ke luar layar** di desktop maupun menghimpit teks di mobile.
- **Popup Fullscreen (`z-[60]`):** Klik foto atau badge *"Lihat penuh"* membuka overlay layar penuh dengan `object-contain max-h-[82dvh]` agar foto *portrait*/*landscape* dapat dilihat utuh tanpa crop, lengkap dengan navigasi panah keyboard (`ArrowLeft`, `ArrowRight`, `Escape`).
- **Strip Thumbnail Adaptif:** Memakai `flex justify-center` + `inline-flex max-w-full` sehingga saat foto sedikit (1–3 foto) thumbnail rapi di tengah dihimpit tombol `<` dan `>`, dan saat foto banyak otomatis melebar penuh dan bisa di-scroll horizontal (`scrollIntoView`).
- **Mobile Scroll Aman:** Bar *"Tutup"* menempel (`shrink-0`) di atas, sedangkan foto + strip thumbnail + panel teks di bawahnya dibungkus kontainer `flex-1 overflow-y-auto` (dan `lg:contents` di desktop).

### 4.4. `imageUploadHelper.js` (Pre-Kompresi WebP 85% di Browser)
Lokasi: `resources/js/lib/imageUploadHelper.js`
- `MAX_PHOTO_SIZE_BYTES = 10 * 1024 * 1024` (**10 MB per foto**, bukan total).
- Dipakai oleh `VisitorPostModal.jsx` (maks. 8 foto), `OfficialGalleryForm.jsx` (maks. 10 foto), `SubakAreaForm.jsx` (cover 1 foto), dan `EducationPointForm.jsx` (thumbnail 1 foto).
- **Proses `prepareUploadFiles(rawFiles, maxSlots)`:**
  1. Memvalidasi tipe `image/*` dan ukuran `<= 10 MB` **per file**.
  2. Menggambar ke `<canvas>` dengan batas sisi maksimal `2048px`.
  3. Mengonversi ke `image/webp` kualitas `0.85` (fallback `image/jpeg` 85% jika browser lama tidak mendukung WebP encode).
  4. **Guard Tambahan:** Jika hasil kompresi foto sangat kompleks masih `> 1.5 MB`, otomatis menurunkan dimensi ke `1440px` kualitas `0.82` agar selalu lolos batas default PHP (`upload_max_filesize=2M` & `post_max_size=8M` pada Herd).
  5. Mengembalikan `{ items: [{ file, preview, originalSize, optimizedSize }], error }`.
