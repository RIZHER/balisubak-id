<?php

namespace Database\Seeders;

use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\User;
use App\Models\VisitorFeedback;
use App\Models\VisualGallery;
use App\Models\VisualGalleryImage;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SubakSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Pengelola (Admin / Pekaseh)
        User::updateOrCreate(
            ['email' => 'admin@balisubak.id'],
            [
                'name' => 'Pekaseh Jatiluwih',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        // 2. Kawasan Subak Percontohan
        $jatiluwih = SubakArea::updateOrCreate(
            ['slug' => 'jatiluwih'],
            [
                'name' => 'Subak Jatiluwih',
                'regency' => 'Tabanan',
                'district' => 'Penebel',
                'summary' => 'Terasering sawah berundak di lereng Gunung Batukaru yang diakui sebagai Warisan Budaya Dunia UNESCO dengan sistem irigasi tradisional Subak yang lestari.',
                'palemahan_info' => 'Temuku, telabah, dan saluran air tradisional menyalurkan mata air Gunung Batukaru secara adil ke ratusan hektare petak sawah bertingkat. Tetaplah berjalan di jalur resmi agar pematang dan saluran irigasi tidak rusak.',
                'pawongan_info' => 'Pekaseh bersama para krama subak mengatur jadwal tanam, pembagian air, dan upacara pertanian melalui musyawarah bersama. Sapa petani dengan ramah, minta izin sebelum memotret, dan utamakan ruang kerja mereka.',
                'latitude' => -8.3688000,
                'longitude' => 115.1311000,
                'trekking_route' => [
                    [-8.3698, 115.1286],
                    [-8.3692, 115.1299],
                    [-8.3687, 115.1311],
                    [-8.3679, 115.1322],
                    [-8.3674, 115.1334],
                    [-8.3683, 115.1342],
                ],
                'conservation_zone' => [
                    [-8.3676, 115.1301],
                    [-8.3671, 115.1318],
                    [-8.3682, 115.1328],
                    [-8.3691, 115.1314],
                    [-8.3686, 115.1299],
                ],
                'cover_image' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80',
                'is_published' => true,
            ]
        );

        $mengwi = SubakArea::updateOrCreate(
            ['slug' => 'mengwi'],
            [
                'name' => 'Kawasan Subak Mengwi',
                'regency' => 'Badung',
                'district' => 'Mengwi',
                'summary' => 'Lanskap sawah dataran rendah dengan jaringan empelan dan telabah tradisional di sekitar pusat warisan budaya Kerajaan Mengwi.',
                'palemahan_info' => 'Air dari bendung tradisional (empelan) dialirkan menuju saluran utama telabah yang menopang sawah produktif dan habitat satwa sawah seperti capung, belut, serta burung kuntul.',
                'pawongan_info' => 'Masyarakat petani Mengwi menjaga solidaritas gotong royong melalui ngayah membersihkan saluran air sebelum musim tanam. Pengunjung diimbau menjaga kebersihan dan tidak mengganggu aktivitas pertanian.',
                'latitude' => -8.5416000,
                'longitude' => 115.1727000,
                'trekking_route' => [
                    [-8.5430, 115.1708],
                    [-8.5422, 115.1719],
                    [-8.5415, 115.1729],
                    [-8.5407, 115.1740],
                    [-8.5402, 115.1751],
                ],
                'conservation_zone' => [
                    [-8.5408, 115.1716],
                    [-8.5403, 115.1734],
                    [-8.5419, 115.1741],
                    [-8.5425, 115.1722],
                ],
                'cover_image' => 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1400&q=80',
                'is_published' => true,
            ]
        );

        // 3. Titik Edukasi / POI (8 titik across 5 categories)
        $temukuAya = EducationPoint::updateOrCreate(
            ['subak_area_id' => $jatiluwih->id, 'name' => 'Temuku Aya'],
            [
                'category' => 'irigasi',
                'description' => 'Bangunan pembagi aliran air utama dalam sistem Subak yang mengatur debit air secara proporsional ke tiap kelompok petak sawah.',
                'visitor_ethics' => 'Jangan mengubah batu penahan air atau membuang sampah ke saluran irigasi.',
                'latitude' => -8.3685000,
                'longitude' => 115.1310000,
                'thumbnail' => 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $jalurTrekking = EducationPoint::updateOrCreate(
            ['subak_area_id' => $jatiluwih->id, 'name' => 'Jalur Trekking Terasering'],
            [
                'category' => 'trekking',
                'description' => 'Rute jalan kaki resmi berpenanda sepanjang ±1,5 km yang melintasi hamparan sawah berundak dengan informasi edukasi di beberapa titik.',
                'visitor_ethics' => 'Tetap berjalan di jalur beton/pematang resmi dan beri jalan kepada petani yang membawa hasil panen.',
                'latitude' => -8.3692000,
                'longitude' => 115.1321000,
                'thumbnail' => 'https://images.unsplash.com/photo-1558005530-a7958896ec60?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $edukasiPadi = EducationPoint::updateOrCreate(
            ['subak_area_id' => $jatiluwih->id, 'name' => 'Titik Edukasi Padi Merah'],
            [
                'category' => 'edukasi',
                'description' => 'Zona pembelajaran siklus tanam varietas padi merah lokal Jatiluwih (beras merah cendana) yang membutuhkan perawatan alami hingga 5–6 bulan.',
                'visitor_ethics' => 'Dilarang memetik bulir padi atau menginjak petak sawah untuk berfoto.',
                'latitude' => -8.3701000,
                'longitude' => 115.1333000,
                'thumbnail' => 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $spotPanorama = EducationPoint::updateOrCreate(
            ['subak_area_id' => $jatiluwih->id, 'name' => 'Panorama Terasering Batukaru'],
            [
                'category' => 'spot_foto',
                'description' => 'Anjungan pandang terbuka untuk mengabadikan panorama bertingkat Subak Jatiluwih dengan latar belakang Gunung Batukaru saat pagi hari.',
                'visitor_ethics' => 'Ambil foto dari area yang diizinkan dan hindari menerbangkan drone di dekat rumah warga atau pura.',
                'latitude' => -8.3696000,
                'longitude' => 115.1289000,
                'thumbnail' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $puraBedugul = EducationPoint::updateOrCreate(
            ['subak_area_id' => $jatiluwih->id, 'name' => 'Area Budaya Pura Bedugul'],
            [
                'category' => 'budaya',
                'description' => 'Pura Subak tempat petani memohon kesuburan dan keseimbangan alam kepada Dewi Sri sebagai bagian dari ritual pertanian Bali.',
                'visitor_ethics' => 'Hormati area sakral, kenakan pakaian sopan, dilarang menerbangkan drone, dan patuhi batas akses pengelola.',
                'latitude' => -8.3674000,
                'longitude' => 115.1338000,
                'thumbnail' => 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $empelanMengwi = EducationPoint::updateOrCreate(
            ['subak_area_id' => $mengwi->id, 'name' => 'Empelan & Telabah Mengwi'],
            [
                'category' => 'irigasi',
                'description' => 'Bendung tradisional dan saluran air utama yang mengalirkan air ke kawasan sawah dataran rendah Mengwi.',
                'visitor_ethics' => 'Jaga kebersihan aliran sungai dan jangan membuang plastik di sekitar saluran air.',
                'latitude' => -8.5411000,
                'longitude' => 115.1723000,
                'thumbnail' => 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $jalurMengwi = EducationPoint::updateOrCreate(
            ['subak_area_id' => $mengwi->id, 'name' => 'Jalur Sawah Desa Mengwi'],
            [
                'category' => 'trekking',
                'description' => 'Lintasan jalan kaki landai di tepi sawah Mengwi yang cocok untuk wisata edukasi keluarga dan pelajar.',
                'visitor_ethics' => 'Tetap berada di jalur utama dan hormati petani yang sedang beraktivitas.',
                'latitude' => -8.5421000,
                'longitude' => 115.1736000,
                'thumbnail' => 'https://images.unsplash.com/photo-1558005530-a7958896ec60?auto=format&fit=crop&w=900&q=80',
            ]
        );

        $baleSubakMengwi = EducationPoint::updateOrCreate(
            ['subak_area_id' => $mengwi->id, 'name' => 'Bale Subak & Ruang Komunitas'],
            [
                'category' => 'edukasi',
                'description' => 'Tempat berkumpulnya pekaseh dan petani untuk berdiskusi mengenai pembagian air, jadwal tanam, dan pelestarian lahan.',
                'visitor_ethics' => 'Minta izin pengelola setempat sebelum memasuki area pertemuan warga.',
                'latitude' => -8.5405000,
                'longitude' => 115.1742000,
                'thumbnail' => 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
            ]
        );

        // 4. Visual Galleries + Visual Gallery Images (variasi 1, 2, 3, 4, dan 7 foto)
        $photos = [
            'terrace_wide' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
            'water_channel' => 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
            'paddy_green' => 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
            'mengwi_field' => 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80',
            'trek_path' => 'https://images.unsplash.com/photo-1558005530-a7958896ec60?auto=format&fit=crop&w=1200&q=80',
            'bali_morning' => 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?auto=format&fit=crop&w=1200&q=80',
            'rice_sunset' => 'https://images.unsplash.com/photo-1536431311719-398b6704d4cc?auto=format&fit=crop&w=1200&q=80',
            'green_hills' => 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        ];

        if (VisualGallery::count() === 0) {
            $seedItems = [
                // Official Galleries (6 dokumentasi resmi)
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $spotPanorama->id,
                    'source_type' => 'official',
                    'title' => 'Terasering Jatiluwih di Pagi Hari',
                    'caption' => 'Petak sawah bertingkat mengikuti kontur perbukitan lereng Gunung Batukaru. Air dialirkan melalui jaringan irigasi Subak dari saluran utama hingga ke setiap petak.',
                    'category' => 'lanskap',
                    'contributor_name' => 'Tim Pengelola Subak Jatiluwih',
                    'contributor_origin' => 'Tabanan, Bali',
                    'captured_at' => '2026-10-12',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(20),
                    'images' => [
                        $photos['terrace_wide'],
                        $photos['trek_path'],
                        $photos['water_channel'],
                        $photos['paddy_green'],
                        $photos['mengwi_field'],
                        $photos['bali_morning'],
                        $photos['rice_sunset'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $temukuAya->id,
                    'source_type' => 'official',
                    'title' => 'Air yang Dibagi Bersama di Temuku',
                    'caption' => 'Temuku membantu membagi aliran air secara transparan dan proporsional ke petak-petak sawah sesuai kesepakatan krama subak.',
                    'category' => 'irigasi',
                    'contributor_name' => 'Pekaseh Jatiluwih',
                    'contributor_origin' => 'Penebel, Tabanan',
                    'captured_at' => '2026-10-18',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(18),
                    'images' => [
                        $photos['water_channel'],
                        $photos['terrace_wide'],
                        $photos['mengwi_field'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $edukasiPadi->id,
                    'source_type' => 'official',
                    'title' => 'Musim Tanam Padi Merah',
                    'caption' => 'Petani bekerja sama menanam bibit padi di petak sawah yang baru terairi, mencerminkan semangat gotong royong Pawongan.',
                    'category' => 'aktivitas_petani',
                    'contributor_name' => 'Pokdarwis Jatiluwih',
                    'contributor_origin' => 'Tabanan, Bali',
                    'captured_at' => '2026-10-25',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(15),
                    'images' => [
                        $photos['paddy_green'],
                        $photos['bali_morning'],
                    ],
                ],
                [
                    'subak_area_id' => $mengwi->id,
                    'education_point_id' => $empelanMengwi->id,
                    'source_type' => 'official',
                    'title' => 'Aliran Telabah Mengwi',
                    'caption' => 'Saluran air tradisional yang terus dirawat warga agar sawah dataran rendah Mengwi tetap subur sepanjang tahun.',
                    'category' => 'irigasi',
                    'contributor_name' => 'Tim Pengelola Subak Mengwi',
                    'contributor_origin' => 'Mengwi, Badung',
                    'captured_at' => '2026-11-01',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(12),
                    'images' => [
                        $photos['mengwi_field'],
                        $photos['water_channel'],
                        $photos['green_hills'],
                    ],
                ],
                [
                    'subak_area_id' => $mengwi->id,
                    'education_point_id' => $jalurMengwi->id,
                    'source_type' => 'official',
                    'title' => 'Ekosistem Sawah Lestari Mengwi',
                    'caption' => 'Pematang yang rimbun menjadi rumah bagi serangga penyerbuk dan burung sawah yang membantu menjaga keseimbangan hama alami.',
                    'category' => 'ekosistem',
                    'contributor_name' => 'Pokdarwis Mengwi',
                    'contributor_origin' => 'Badung, Bali',
                    'captured_at' => '2026-11-04',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(10),
                    'images' => [
                        $photos['trek_path'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $jalurTrekking->id,
                    'source_type' => 'official',
                    'title' => 'Jalur Trekking Pematang Resmi',
                    'caption' => 'Jalur pejalan kaki yang ditata rapi memudahkan wisatawan menikmati keindahan Subak tanpa merusak tanaman petani.',
                    'category' => 'lanskap',
                    'contributor_name' => 'Tim Pengelola Subak Jatiluwih',
                    'contributor_origin' => 'Tabanan, Bali',
                    'captured_at' => '2026-11-08',
                    'status' => 'published',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(9),
                    'images' => [
                        $photos['bali_morning'],
                        $photos['trek_path'],
                        $photos['terrace_wide'],
                        $photos['rice_sunset'],
                    ],
                ],

                // Visitor Posts (5 belum ditinjau + 1 disembunyikan)
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $jalurTrekking->id,
                    'source_type' => 'visitor',
                    'title' => 'Sore di pematang Jatiluwih',
                    'caption' => 'Berjalan menyusuri jalur trekking resmi saat cahaya sore membuat pantulan air di terasering terlihat sangat tenang.',
                    'category' => 'lanskap',
                    'contributor_name' => 'Nadia Putri',
                    'contributor_origin' => 'Bandung',
                    'captured_at' => now()->toDateString(),
                    'status' => 'published',
                    'is_reviewed' => false,
                    'created_at' => now()->subMinutes(15),
                    'images' => [
                        $photos['terrace_wide'],
                        $photos['trek_path'],
                        $photos['bali_morning'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $spotPanorama->id,
                    'source_type' => 'visitor',
                    'title' => 'Pagi di jalur sawah',
                    'caption' => 'Baru tahu kalau pembagian air sawah di sini diatur oleh pekaseh lewat temuku. Sangat edukatif!',
                    'category' => 'lanskap',
                    'contributor_name' => 'Nadia Putri',
                    'contributor_origin' => 'Bandung',
                    'captured_at' => now()->subDay()->toDateString(),
                    'status' => 'published',
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(1),
                    'images' => [
                        $photos['trek_path'],
                        $photos['terrace_wide'],
                    ],
                ],
                [
                    'subak_area_id' => $mengwi->id,
                    'education_point_id' => $jalurMengwi->id,
                    'source_type' => 'visitor',
                    'title' => 'Menyusuri sawah Mengwi',
                    'caption' => 'Suasana sawah di Mengwi masih sangat asri dan sejuk, saluran airnya jernih dan bersih.',
                    'category' => 'lanskap',
                    'contributor_name' => 'Komang Arta',
                    'contributor_origin' => 'Badung',
                    'captured_at' => now()->subDays(2)->toDateString(),
                    'status' => 'published',
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(2),
                    'images' => [
                        $photos['mengwi_field'],
                        $photos['paddy_green'],
                        $photos['water_channel'],
                        $photos['green_hills'],
                        $photos['bali_morning'],
                        $photos['rice_sunset'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $edukasiPadi->id,
                    'source_type' => 'visitor',
                    'title' => 'Embun di pucuk padi',
                    'caption' => 'Melihat langsung ekosistem sawah yang sehat dengan banyak capung dan embun pagi di daun padi merah.',
                    'category' => 'ekosistem',
                    'contributor_name' => 'Saras Dewi',
                    'contributor_origin' => 'Denpasar',
                    'captured_at' => now()->subDays(3)->toDateString(),
                    'status' => 'published',
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(3),
                    'images' => [
                        $photos['paddy_green'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $temukuAya->id,
                    'source_type' => 'visitor',
                    'title' => 'Air di sela petak sawah',
                    'caption' => 'Suara gemericik air dari saluran telabah membuat pengalaman berjalan kaki di Subak terasa damai.',
                    'category' => 'irigasi',
                    'contributor_name' => 'Ayu Lestari',
                    'contributor_origin' => 'Singaraja',
                    'captured_at' => now()->subDays(4)->toDateString(),
                    'status' => 'published',
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(4),
                    'images' => [
                        $photos['water_channel'],
                        $photos['mengwi_field'],
                    ],
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => null,
                    'source_type' => 'visitor',
                    'title' => 'Menjelang musim tanam',
                    'caption' => 'Contoh kiriman pengunjung yang sementara disembunyikan oleh pengelola saat post-moderation.',
                    'category' => 'aktivitas_petani',
                    'contributor_name' => 'Bima Putra',
                    'contributor_origin' => 'Surabaya',
                    'captured_at' => now()->subDays(5)->toDateString(),
                    'status' => 'hidden',
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(5),
                    'images' => [
                        $photos['bali_morning'],
                    ],
                ],
            ];

            foreach ($seedItems as $item) {
                $galleryPhotos = $item['images'];
                unset($item['images']);

                $gallery = VisualGallery::create([
                    ...$item,
                    'image_path' => $galleryPhotos[0],
                    'updated_at' => $item['created_at'],
                ]);

                foreach ($galleryPhotos as $index => $photoUrl) {
                    VisualGalleryImage::create([
                        'visual_gallery_id' => $gallery->id,
                        'image_path' => $photoUrl,
                        'sort_order' => $index,
                    ]);
                }
            }
        }

        // 5. Umpan Balik & Buku Tamu
        if (VisitorFeedback::count() === 0) {
            VisitorFeedback::insert([
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $jalurTrekking->id,
                    'visitor_name' => 'Komang',
                    'origin' => 'Badung',
                    'message' => 'Apakah jalur utara sedang dibuka untuk kunjungan pagi hari?',
                    'rating' => 4,
                    'is_visible' => true,
                    'is_reviewed' => false,
                    'created_at' => now()->subHours(5),
                    'updated_at' => now()->subHours(5),
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $temukuAya->id,
                    'visitor_name' => 'Saras',
                    'origin' => 'Denpasar',
                    'message' => 'Ada beberapa sampah plastik di dekat saluran air sisi timur, semoga bisa segera dibersihkan.',
                    'rating' => 4,
                    'is_visible' => true,
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(1),
                    'updated_at' => now()->subDays(1),
                ],
                [
                    'subak_area_id' => $jatiluwih->id,
                    'education_point_id' => $spotPanorama->id,
                    'visitor_name' => 'Nadia Putri',
                    'origin' => 'Bandung',
                    'message' => 'Penanda jalurnya sangat membantu kami tetap berada di area yang boleh dilewati.',
                    'rating' => 5,
                    'is_visible' => true,
                    'is_reviewed' => false,
                    'created_at' => now()->subDays(2),
                    'updated_at' => now()->subDays(2),
                ],
                [
                    'subak_area_id' => $mengwi->id,
                    'education_point_id' => $empelanMengwi->id,
                    'visitor_name' => 'Ayu',
                    'origin' => 'Tabanan',
                    'message' => 'Kapan jadwal musim tanam berikutnya di kawasan Subak Mengwi? Tempatnya sangat edukatif untuk mahasiswa.',
                    'rating' => 5,
                    'is_visible' => true,
                    'is_reviewed' => true,
                    'created_at' => now()->subDays(4),
                    'updated_at' => now()->subDays(4),
                ],
            ]);
        }
    }
}
