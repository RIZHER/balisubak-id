<?php

namespace Tests\Unit;

use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\User;
use App\Models\VisitorFeedback;
use App\Models\VisualGallery;
use App\Models\VisualGalleryImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelRelationsAndAccessorsTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_is_admin_helper(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $editor = User::factory()->create(['role' => 'editor']);

        $this->assertTrue($admin->isAdmin());
        $this->assertFalse($editor->isAdmin());
    }

    public function test_subak_area_casts_and_cover_image_url_accessor(): void
    {
        $subakExternal = SubakArea::create([
            'name' => 'Subak Jatiluwih',
            'slug' => 'jatiluwih',
            'regency' => 'Tabanan',
            'district' => 'Penebel',
            'summary' => 'Ringkasan',
            'palemahan_info' => 'Palemahan',
            'pawongan_info' => 'Pawongan',
            'latitude' => -8.3688,
            'longitude' => 115.1311,
            'trekking_route' => [[-8.369, 115.129], [-8.368, 115.131]],
            'conservation_zone' => [[-8.367, 115.130], [-8.367, 115.132], [-8.369, 115.131]],
            'cover_image' => 'https://example.com/cover.webp',
            'is_published' => true,
        ]);

        $subakLocal = SubakArea::create([
            'name' => 'Subak Draf',
            'slug' => 'subak-draf',
            'regency' => 'Badung',
            'district' => 'Mengwi',
            'summary' => 'Ringkasan',
            'palemahan_info' => 'Palemahan',
            'pawongan_info' => 'Pawongan',
            'latitude' => -8.5416,
            'longitude' => 115.1727,
            'cover_image' => 'subak-covers/local.webp',
            'is_published' => false,
        ]);

        $this->assertIsArray($subakExternal->trekking_route);
        $this->assertCount(2, $subakExternal->trekking_route);
        $this->assertIsArray($subakExternal->conservation_zone);
        $this->assertSame('https://example.com/cover.webp', $subakExternal->cover_image_url);
        $this->assertStringEndsWith('/storage/subak-covers/local.webp', $subakLocal->cover_image_url);
        $this->assertSame(1, SubakArea::published()->count());
    }

    public function test_visual_gallery_returns_ordered_all_image_urls_and_scopes(): void
    {
        $subak = SubakArea::create([
            'name' => 'Subak Test',
            'slug' => 'subak-test',
            'regency' => 'Tabanan',
            'district' => 'Penebel',
            'summary' => 'Ringkasan',
            'palemahan_info' => 'Palemahan',
            'pawongan_info' => 'Pawongan',
            'latitude' => -8.3688,
            'longitude' => 115.1311,
            'is_published' => true,
        ]);

        $gallery = VisualGallery::create([
            'subak_area_id' => $subak->id,
            'source_type' => 'visitor',
            'title' => 'Multi Foto Test',
            'caption' => 'Tiga foto berurutan',
            'category' => 'lanskap',
            'image_path' => 'galleries/visitor/first.webp',
            'contributor_name' => 'Putu',
            'status' => 'published',
            'is_reviewed' => false,
        ]);

        VisualGalleryImage::create([
            'visual_gallery_id' => $gallery->id,
            'image_path' => 'galleries/visitor/second.webp',
            'sort_order' => 2,
        ]);
        VisualGalleryImage::create([
            'visual_gallery_id' => $gallery->id,
            'image_path' => 'galleries/visitor/first.webp',
            'sort_order' => 0,
        ]);
        VisualGalleryImage::create([
            'visual_gallery_id' => $gallery->id,
            'image_path' => 'galleries/visitor/middle.webp',
            'sort_order' => 1,
        ]);

        $fresh = VisualGallery::findOrFail($gallery->id);
        $this->assertCount(3, $fresh->all_image_urls);
        $this->assertStringEndsWith('/storage/galleries/visitor/first.webp', $fresh->all_image_urls[0]);
        $this->assertStringEndsWith('/storage/galleries/visitor/middle.webp', $fresh->all_image_urls[1]);
        $this->assertStringEndsWith('/storage/galleries/visitor/second.webp', $fresh->all_image_urls[2]);

        $this->assertSame(1, VisualGallery::visitor()->published()->unreviewed()->count());
        $this->assertSame(0, VisualGallery::official()->count());
    }

    public function test_visitor_feedback_links_subak_area_and_education_point(): void
    {
        $subak = SubakArea::create([
            'name' => 'Subak Mengwi',
            'slug' => 'mengwi',
            'regency' => 'Badung',
            'district' => 'Mengwi',
            'summary' => 'Ringkasan',
            'palemahan_info' => 'Palemahan',
            'pawongan_info' => 'Pawongan',
            'latitude' => -8.5416,
            'longitude' => 115.1727,
            'is_published' => true,
        ]);

        $point = EducationPoint::create([
            'subak_area_id' => $subak->id,
            'name' => 'Empelan Mengwi',
            'category' => 'irigasi',
            'description' => 'Bendung tradisional',
            'latitude' => -8.5411,
            'longitude' => 115.1723,
        ]);

        $feedback = VisitorFeedback::create([
            'subak_area_id' => $subak->id,
            'education_point_id' => $point->id,
            'visitor_name' => 'Komang',
            'origin' => 'Badung',
            'message' => 'Sangat edukatif!',
            'rating' => 5,
            'is_visible' => true,
            'is_reviewed' => false,
        ]);

        $this->assertSame($subak->id, $feedback->subakArea->id);
        $this->assertSame($point->id, $feedback->educationPoint->id);
        $this->assertSame(1, VisitorFeedback::visible()->unreviewed()->count());
    }
}
