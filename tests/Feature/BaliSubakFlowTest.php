<?php

namespace Tests\Feature;

use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\VisualGallery;
use Database\Seeders\SubakSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BaliSubakFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_public_pages_render_with_expected_inertia_components(): void
    {
        $this->seed(SubakSeeder::class);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Home')
                ->has('stats')
                ->has('featuredSubaks', 2)
            );

        $this->get('/peta')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/ExploreMap')
                ->has('subakAreas', 2)
                ->has('educationPoints', 8)
            );

        $this->get('/subak/jatiluwih')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SubakDetail')
                ->where('subak.slug', 'jatiluwih')
                ->has('subak.official_galleries')
                ->has('subak.visitor_posts')
            );

        $this->get('/galeri?source=official')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Gallery')
                ->where('filters.source', 'official')
                ->has('galleries', 6)
            );

        $this->get('/etika-kunjungan')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Public/EthicsGuide'));
    }

    public function test_visitor_can_auto_publish_multiple_photos_as_webp_without_login(): void
    {
        Storage::fake('public');
        $this->seed(SubakSeeder::class);

        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();
        $point = EducationPoint::where('subak_area_id', $subak->id)->firstOrFail();

        $response = $this->post(route('public.visitor-posts.store'), [
            'subak_area_id' => $subak->id,
            'education_point_id' => $point->id,
            'title' => 'Pemandangan Pagi Jatiluwih',
            'caption' => 'Air mengalir sangat jernih melewati temuku pagi ini.',
            'category' => 'irigasi',
            'contributor_name' => 'Made Surya',
            'contributor_origin' => 'Gianyar',
            'images' => [
                UploadedFile::fake()->image('jatiluwih-1.jpg', 1200, 900),
                UploadedFile::fake()->image('jatiluwih-2.png', 900, 1200),
                UploadedFile::fake()->image('jatiluwih-3.jpg', 800, 600),
            ],
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $post = VisualGallery::where('title', 'Pemandangan Pagi Jatiluwih')->first();
        $this->assertNotNull($post);
        $this->assertSame('visitor', $post->source_type);
        $this->assertSame('published', $post->status);
        $this->assertFalse($post->is_reviewed);
        $this->assertStringEndsWith('.webp', $post->image_path);
        $this->assertCount(3, $post->images);
        $this->assertCount(3, $post->all_image_urls);

        foreach ($post->images as $img) {
            $this->assertStringEndsWith('.webp', $img->image_path);
            Storage::disk('public')->assertExists($img->image_path);
        }
    }

    public function test_visitor_post_validation_rejects_missing_or_too_many_images(): void
    {
        $this->seed(SubakSeeder::class);
        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();

        // Tanpa foto
        $this->post(route('public.visitor-posts.store'), [
            'subak_area_id' => $subak->id,
            'title' => 'Tanpa Foto',
            'caption' => 'Harus gagal validasi',
            'category' => 'lanskap',
            'contributor_name' => 'Wayan',
            'images' => [],
        ])->assertSessionHasErrors('images');

        // Lebih dari 8 foto
        $tooMany = [];
        for ($i = 0; $i < 9; $i++) {
            $tooMany[] = UploadedFile::fake()->image("foto-{$i}.jpg", 400, 300);
        }

        $this->post(route('public.visitor-posts.store'), [
            'subak_area_id' => $subak->id,
            'title' => 'Terlalu Banyak Foto',
            'caption' => 'Maksimal 8 foto',
            'category' => 'lanskap',
            'contributor_name' => 'Wayan',
            'images' => $tooMany,
        ])->assertSessionHasErrors('images');
    }

    public function test_visitor_can_submit_guestbook_feedback_with_education_point(): void
    {
        $this->seed(SubakSeeder::class);

        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();
        $point = EducationPoint::where('subak_area_id', $subak->id)->firstOrFail();

        $response = $this->post(route('public.feedbacks.store'), [
            'subak_area_id' => $subak->id,
            'education_point_id' => $point->id,
            'visitor_name' => 'Putu Ayu',
            'origin' => 'Denpasar',
            'rating' => 5,
            'message' => 'Penjelasan mengenai temuku sangat mudah dipahami.',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('visitor_feedbacks', [
            'subak_area_id' => $subak->id,
            'education_point_id' => $point->id,
            'visitor_name' => 'Putu Ayu',
            'rating' => 5,
            'is_visible' => true,
            'is_reviewed' => false,
        ]);
    }

    public function test_feedback_validation_rejects_invalid_rating(): void
    {
        $this->seed(SubakSeeder::class);
        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();

        $this->post(route('public.feedbacks.store'), [
            'subak_area_id' => $subak->id,
            'visitor_name' => 'Ketut',
            'rating' => 6,
            'message' => 'Rating tidak valid',
        ])->assertSessionHasErrors('rating');
    }
}
