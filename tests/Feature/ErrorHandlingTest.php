<?php

namespace Tests\Feature;

use App\Models\SubakArea;
use Database\Seeders\SubakSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Exceptions\PostTooLargeException;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ErrorHandlingTest extends TestCase
{
    use RefreshDatabase;

    public function test_production_mode_renders_friendly_inertia_error_page_on_404(): void
    {
        config(['app.debug' => false]);

        $this->get('/halaman-yang-tidak-ada')
            ->assertStatus(404)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Error')
                ->where('status', 404)
            );
    }

    public function test_production_mode_renders_friendly_inertia_error_page_on_500(): void
    {
        config(['app.debug' => false]);

        Route::middleware('web')->get('/_test-trigger-500', function () {
            abort(500, 'Simulated internal error');
        });

        $this->get('/_test-trigger-500')
            ->assertStatus(500)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Error')
                ->where('status', 500)
            );
    }

    public function test_production_mode_redirects_with_flash_error_on_413_post_too_large(): void
    {
        config(['app.debug' => false]);

        Route::middleware('web')->post('/_test-trigger-413', function () {
            throw new PostTooLargeException('Simulated oversized upload');
        });

        $this->from('/galeri')
            ->post('/_test-trigger-413')
            ->assertRedirect('/galeri')
            ->assertSessionHas('error');
    }

    public function test_production_mode_redirects_with_flash_error_on_429_rate_limit(): void
    {
        config(['app.debug' => false]);
        $this->seed(SubakSeeder::class);
        $subak = SubakArea::where('slug', 'jatiluwih')->firstOrFail();

        $payload = [
            'subak_area_id' => $subak->id,
            'visitor_name' => 'Tester',
            'rating' => 5,
            'message' => 'Uji rate limiter',
        ];

        // 5 kiriman pertama sukses
        for ($i = 0; $i < 5; $i++) {
            $this->from('/subak/jatiluwih')
                ->post(route('public.feedbacks.store'), $payload)
                ->assertRedirect('/subak/jatiluwih')
                ->assertSessionHas('success');
        }

        // Kiriman ke-6 terkena throttle:5,1 dan diarahkan balik dengan pesan ramah
        $this->from('/subak/jatiluwih')
            ->post(route('public.feedbacks.store'), $payload)
            ->assertRedirect('/subak/jatiluwih')
            ->assertSessionHas('error');
    }

    public function test_debug_mode_preserves_native_laravel_error_and_shares_app_debug_true(): void
    {
        config(['app.debug' => true]);
        $this->seed(SubakSeeder::class);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('appDebug', true)
            );

        Route::middleware('web')->post('/_test-debug-413', function () {
            throw new PostTooLargeException('Debug oversized upload');
        });

        // Saat APP_DEBUG=true, error 413 asli tetap muncul (tidak di-redirect)
        $this->from('/galeri')
            ->post('/_test-debug-413')
            ->assertStatus(413);
    }
}
