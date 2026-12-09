<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVisitorPostRequest;
use App\Models\VisualGallery;
use App\Models\VisualGalleryImage;
use App\Services\ImageOptimizationService;
use Illuminate\Http\RedirectResponse;

class VisitorPostController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    public function store(StoreVisitorPostRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $files = $request->file('images', []);

        $storedPaths = [];
        foreach ($files as $file) {
            $storedPaths[] = $this->imageOptimizer->storeAsWebp($file, 'galleries/visitor');
        }

        $gallery = VisualGallery::create([
            'subak_area_id' => $validated['subak_area_id'],
            'education_point_id' => ! empty($validated['education_point_id']) ? $validated['education_point_id'] : null,
            'source_type' => 'visitor',
            'title' => $validated['title'],
            'caption' => $validated['caption'],
            'category' => $validated['category'],
            'image_path' => $storedPaths[0],
            'contributor_name' => $validated['contributor_name'],
            'contributor_origin' => $validated['contributor_origin'] ?? null,
            'captured_at' => now()->toDateString(),
            'status' => 'published',
            'is_reviewed' => false,
        ]);

        foreach ($storedPaths as $index => $path) {
            VisualGalleryImage::create([
                'visual_gallery_id' => $gallery->id,
                'image_path' => $path,
                'sort_order' => $index,
            ]);
        }

        $count = count($storedPaths);
        $message = $count > 1
            ? "{$count} foto berhasil dioptimalkan (WebP) dan diterbitkan! Terima kasih telah berbagi dokumentasi Subak."
            : 'Foto berhasil dioptimalkan (WebP) dan diterbitkan! Terima kasih telah berbagi dokumentasi Subak.';

        return back()->with('success', $message);
    }
}
