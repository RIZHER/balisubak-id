<?php

namespace Tests\Feature;

use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\User;
use App\Models\VisitorFeedback;
use App\Models\VisualGallery;
use Database\Seeders\SubakSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminCrudTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(SubakSeeder::class);
        $this->admin = User::where('email', 'admin@balisubak.id')->firstOrFail();
    }

    public function test_guest_is_redirected_to_login_from_admin_routes(): void
    {
        $this->get('/admin/dashboard')->assertRedirect('/login');
        $this->get('/admin/subak')->assertRedirect('/login');
        $this->get('/admin/titik-edukasi')->assertRedirect('/login');
        $this->get('/admin/galeri-resmi')->assertRedirect('/login');
        $this->get('/admin/postingan-pengunjung')->assertRedirect('/login');
        $this->get('/admin/umpan-balik')->assertRedirect('/login');
    }

    public function test_admin_dashboard_shares_live_notification_counts(): void
    {
        $this->actingAs($this->admin)
            ->get('/admin/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('adminNotifications.unreviewedPostsCount', 5)
                ->where('adminNotifications.unreviewedFeedbacksCount', 3)
                ->where('adminNotifications.totalUnreviewedCount', 8)
            );
    }

    public function test_admin_can_crud_subak_area_with_webp_cover(): void
    {
        Storage::fake('public');

        // Create
        $this->actingAs($this->admin)
            ->post(route('admin.subak.store'), [
                'name' => 'Subak Tegalalang',
                'slug' => 'tegalalang',
                'regency' => 'Gianyar',
                'district' => 'Tegalalang',
                'summary' => 'Terasering ikonik di Gianyar.',
                'palemahan_info' => 'Sistem irigasi berundak tradisional.',
                'pawongan_info' => 'Dikelola bersama oleh krama subak Tegalalang.',
                'latitude' => -8.4312,
                'longitude' => 115.2793,
                'trekking_route' => json_encode([[-8.431, 115.279], [-8.432, 115.280]]),
                'conservation_zone' => json_encode([[-8.430, 115.278], [-8.430, 115.281], [-8.433, 115.280]]),
                'cover_image' => UploadedFile::fake()->image('tegalalang.jpg', 1600, 1000),
                'is_published' => true,
            ])
            ->assertRedirect(route('admin.subak.index'));

        $area = SubakArea::where('slug', 'tegalalang')->firstOrFail();
        $this->assertStringEndsWith('.webp', $area->cover_image);
        Storage::disk('public')->assertExists($area->cover_image);
        $this->assertCount(2, $area->trekking_route);

        // Update
        $oldCover = $area->cover_image;
        $this->actingAs($this->admin)
            ->put(route('admin.subak.update', $area->id), [
                'name' => 'Subak Tegalalang Baru',
                'slug' => 'tegalalang',
                'regency' => 'Gianyar',
                'district' => 'Tegalalang',
                'summary' => 'Ringkasan diperbarui.',
                'palemahan_info' => 'Palemahan diperbarui.',
                'pawongan_info' => 'Pawongan diperbarui.',
                'latitude' => -8.4315,
                'longitude' => 115.2795,
                'cover_image' => UploadedFile::fake()->image('tegalalang-v2.png', 1000, 800),
                'is_published' => true,
            ])
            ->assertRedirect(route('admin.subak.index'));

        $area->refresh();
        $this->assertSame('Subak Tegalalang Baru', $area->name);
        Storage::disk('public')->assertMissing($oldCover);
        Storage::disk('public')->assertExists($area->cover_image);

        // Delete
        $currentCover = $area->cover_image;
        $this->actingAs($this->admin)
            ->delete(route('admin.subak.destroy', $area->id))
            ->assertRedirect(route('admin.subak.index'));

        $this->assertDatabaseMissing('subak_areas', ['id' => $area->id]);
        Storage::disk('public')->assertMissing($currentCover);
    }

    public function test_admin_can_crud_education_point_with_webp_thumbnail(): void
    {
        Storage::fake('public');
        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();

        $this->actingAs($this->admin)
            ->post(route('admin.titik-edukasi.store'), [
                'subak_area_id' => $subak->id,
                'name' => 'Telabah Kangin',
                'category' => 'irigasi',
                'description' => 'Saluran air sisi timur Jatiluwih.',
                'visitor_ethics' => 'Jangan membuang sampah di saluran.',
                'latitude' => -8.3680,
                'longitude' => 115.1320,
                'thumbnail' => UploadedFile::fake()->image('telabah.jpg', 900, 700),
            ])
            ->assertRedirect(route('admin.titik-edukasi.index'));

        $point = EducationPoint::where('name', 'Telabah Kangin')->firstOrFail();
        $this->assertStringEndsWith('.webp', $point->thumbnail);
        Storage::disk('public')->assertExists($point->thumbnail);

        $thumb = $point->thumbnail;
        $this->actingAs($this->admin)
            ->delete(route('admin.titik-edukasi.destroy', $point->id))
            ->assertRedirect(route('admin.titik-edukasi.index'));

        $this->assertDatabaseMissing('education_points', ['id' => $point->id]);
        Storage::disk('public')->assertMissing($thumb);
    }

    public function test_admin_can_crud_multi_photo_official_gallery_and_clean_up_files(): void
    {
        Storage::fake('public');
        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();

        // Create with 2 photos
        $this->actingAs($this->admin)
            ->post(route('admin.galeri-resmi.store'), [
                'subak_area_id' => $subak->id,
                'title' => 'Panen Raya Padi Merah',
                'caption' => 'Dokumentasi panen raya petani Jatiluwih.',
                'category' => 'aktivitas_petani',
                'contributor_name' => 'Pekaseh',
                'contributor_origin' => 'Tabanan',
                'captured_at' => '2026-12-01',
                'images' => [
                    UploadedFile::fake()->image('panen-1.jpg', 1200, 800),
                    UploadedFile::fake()->image('panen-2.jpg', 800, 1200),
                ],
            ])
            ->assertRedirect(route('admin.galeri-resmi.index'));

        $gallery = VisualGallery::where('title', 'Panen Raya Padi Merah')->firstOrFail();
        $this->assertSame('official', $gallery->source_type);
        $this->assertTrue($gallery->is_reviewed);
        $this->assertCount(2, $gallery->images);

        $firstImage = $gallery->images[0];
        $secondImage = $gallery->images[1];

        // Validation: cannot remove ALL photos without uploading replacement
        $this->actingAs($this->admin)
            ->put(route('admin.galeri-resmi.update', $gallery->id), [
                'subak_area_id' => $subak->id,
                'title' => 'Panen Raya Padi Merah',
                'caption' => 'Update',
                'category' => 'aktivitas_petani',
                'contributor_name' => 'Pekaseh',
                'removed_image_ids' => [$firstImage->id, $secondImage->id],
            ])
            ->assertSessionHasErrors('images');

        // Valid update: remove first photo & add 1 new photo
        $this->actingAs($this->admin)
            ->put(route('admin.galeri-resmi.update', $gallery->id), [
                'subak_area_id' => $subak->id,
                'title' => 'Panen Raya Updated',
                'caption' => 'Caption diperbarui',
                'category' => 'aktivitas_petani',
                'contributor_name' => 'Pekaseh',
                'removed_image_ids' => [$firstImage->id],
                'images' => [
                    UploadedFile::fake()->image('panen-3.png', 1000, 750),
                ],
            ])
            ->assertRedirect(route('admin.galeri-resmi.index'));

        $gallery->refresh();
        $this->assertSame('Panen Raya Updated', $gallery->title);
        $this->assertCount(2, $gallery->images);
        Storage::disk('public')->assertMissing($firstImage->image_path);
        $this->assertSame($secondImage->image_path, $gallery->image_path);

        // Delete removes all remaining WebP files
        $remainingPaths = $gallery->images->pluck('image_path')->all();
        $this->actingAs($this->admin)
            ->delete(route('admin.galeri-resmi.destroy', $gallery->id))
            ->assertRedirect(route('admin.galeri-resmi.index'));

        foreach ($remainingPaths as $path) {
            Storage::disk('public')->assertMissing($path);
        }
    }

    public function test_admin_moderation_updates_posts_feedbacks_and_notification_counts(): void
    {
        $post = VisualGallery::visitor()->unreviewed()->firstOrFail();

        $this->actingAs($this->admin)
            ->patch(route('admin.postingan-pengunjung.review', $post->id))
            ->assertRedirect();
        $this->assertTrue($post->fresh()->is_reviewed);

        $this->actingAs($this->admin)
            ->patch(route('admin.postingan-pengunjung.toggle-status', $post->id))
            ->assertRedirect();
        $this->assertSame('hidden', $post->fresh()->status);

        $feedback = VisitorFeedback::unreviewed()->firstOrFail();
        $this->actingAs($this->admin)
            ->patch(route('admin.umpan-balik.review', $feedback->id))
            ->assertRedirect();
        $this->assertTrue($feedback->fresh()->is_reviewed);

        $this->actingAs($this->admin)
            ->patch(route('admin.umpan-balik.toggle-visibility', $feedback->id))
            ->assertRedirect();
        $this->assertFalse($feedback->fresh()->is_visible);

        // Notification counts dropped by 1 each (5 -> 4, 3 -> 2, total 6)
        $this->actingAs($this->admin)
            ->get('/admin/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->where('adminNotifications.unreviewedPostsCount', 4)
                ->where('adminNotifications.unreviewedFeedbacksCount', 2)
                ->where('adminNotifications.totalUnreviewedCount', 6)
            );
    }

    public function test_admin_geocode_endpoint_searches_locations_via_nominatim(): void
    {
        Http::fake([
            'https://nominatim.openstreetmap.org/search*' => Http::response([
                [
                    'place_id' => 123456,
                    'name' => 'Jalan Jatiluwih Kawan',
                    'display_name' => 'Jalan Jatiluwih Kawan, Penebel, Tabanan, Bali, Indonesia',
                    'lat' => '-8.3688123',
                    'lon' => '115.1311456',
                    'type' => 'road',
                ],
            ], 200),
        ]);

        $this->get('/admin/geocode?q=Jatiluwih')->assertRedirect('/login');

        $this->actingAs($this->admin)
            ->getJson('/admin/geocode?q=Jatiluwih')
            ->assertOk()
            ->assertJsonPath('results.0.name', 'Jalan Jatiluwih Kawan')
            ->assertJsonPath('results.0.latitude', -8.3688123)
            ->assertJsonPath('results.0.longitude', 115.1311456);
    }
}
