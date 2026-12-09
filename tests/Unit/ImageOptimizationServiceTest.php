<?php

namespace Tests\Unit;

use App\Services\ImageOptimizationService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImageOptimizationServiceTest extends TestCase
{
    public function test_it_converts_large_jpeg_to_webp_and_scales_down_proportionally(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('jatiluwih-hi-res.jpg', 3000, 2000);
        $service = app(ImageOptimizationService::class);

        $path = $service->storeAsWebp($file, 'galleries/visitor');

        $this->assertStringStartsWith('galleries/visitor/', $path);
        $this->assertStringEndsWith('.webp', $path);
        Storage::disk('public')->assertExists($path);

        $info = getimagesize(Storage::disk('public')->path($path));
        $this->assertNotFalse($info);
        $this->assertSame('image/webp', $info['mime']);
        $this->assertSame(2048, $info[0]);
        $this->assertSame(1365, $info[1]);
    }

    public function test_it_preserves_dimensions_for_smaller_images(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('small-photo.png', 640, 480);
        $service = app(ImageOptimizationService::class);

        $path = $service->storeAsWebp($file, 'education-points');

        Storage::disk('public')->assertExists($path);
        $info = getimagesize(Storage::disk('public')->path($path));
        $this->assertNotFalse($info);
        $this->assertSame('image/webp', $info['mime']);
        $this->assertSame(640, $info[0]);
        $this->assertSame(480, $info[1]);
    }

    public function test_delete_local_deletes_storage_file_and_ignores_external_urls(): void
    {
        Storage::fake('public');

        Storage::disk('public')->put('galleries/test.webp', 'dummy-webp');
        $service = app(ImageOptimizationService::class);

        $service->deleteLocal('https://images.unsplash.com/example.jpg');
        Storage::disk('public')->assertExists('galleries/test.webp');

        $service->deleteLocal('galleries/test.webp');
        Storage::disk('public')->assertMissing('galleries/test.webp');
    }
}
