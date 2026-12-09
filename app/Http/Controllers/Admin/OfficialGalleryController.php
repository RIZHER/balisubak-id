<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOfficialGalleryRequest;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\VisualGallery;
use App\Models\VisualGalleryImage;
use App\Services\ImageOptimizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OfficialGalleryController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $subakAreaId = $request->string('subak_area_id')->toString();
        $category = $request->string('category')->toString();

        $galleries = VisualGallery::official()
            ->with(['subakArea:id,name', 'educationPoint:id,name', 'images'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('contributor_name', 'like', "%{$search}%");
                });
            })
            ->when($subakAreaId !== '' && $subakAreaId !== 'all', fn ($q) => $q->where('subak_area_id', $subakAreaId))
            ->when($category !== '' && $category !== 'all', fn ($q) => $q->where('category', $category))
            ->latest()
            ->get();

        $subakAreas = SubakArea::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/OfficialGalleries/Index', [
            'galleries' => $galleries,
            'subakAreas' => $subakAreas,
            'filters' => [
                'search' => $search,
                'subak_area_id' => $subakAreaId ?: 'all',
                'category' => $category ?: 'all',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/OfficialGalleries/Create', [
            'subakAreas' => SubakArea::orderBy('name')->get(['id', 'name']),
            'educationPoints' => EducationPoint::orderBy('name')->get(['id', 'subak_area_id', 'name']),
        ]);
    }

    public function store(StoreOfficialGalleryRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $files = $request->file('images', []);

        $storedPaths = [];
        foreach ($files as $file) {
            $storedPaths[] = $this->imageOptimizer->storeAsWebp($file, 'galleries/official');
        }

        $gallery = VisualGallery::create([
            'subak_area_id' => $validated['subak_area_id'],
            'education_point_id' => ! empty($validated['education_point_id']) ? $validated['education_point_id'] : null,
            'source_type' => 'official',
            'title' => $validated['title'],
            'caption' => $validated['caption'],
            'category' => $validated['category'],
            'image_path' => $storedPaths[0],
            'contributor_name' => $validated['contributor_name'],
            'contributor_origin' => $validated['contributor_origin'] ?? null,
            'captured_at' => $validated['captured_at'] ?? now()->toDateString(),
            'status' => 'published',
            'is_reviewed' => true,
        ]);

        foreach ($storedPaths as $index => $path) {
            VisualGalleryImage::create([
                'visual_gallery_id' => $gallery->id,
                'image_path' => $path,
                'sort_order' => $index,
            ]);
        }

        return redirect()
            ->route('admin.galeri-resmi.index')
            ->with('success', 'Dokumentasi resmi ('.count($storedPaths).' foto WebP) berhasil ditambahkan.');
    }

    public function edit(VisualGallery $visualGallery): Response
    {
        abort_if($visualGallery->source_type !== 'official', 404);
        $visualGallery->load('images');

        return Inertia::render('Admin/OfficialGalleries/Edit', [
            'gallery' => $visualGallery,
            'subakAreas' => SubakArea::orderBy('name')->get(['id', 'name']),
            'educationPoints' => EducationPoint::orderBy('name')->get(['id', 'subak_area_id', 'name']),
        ]);
    }

    public function update(StoreOfficialGalleryRequest $request, VisualGallery $visualGallery): RedirectResponse
    {
        abort_if($visualGallery->source_type !== 'official', 404);

        $validated = $request->validated();

        $visualGallery->update([
            'subak_area_id' => $validated['subak_area_id'],
            'education_point_id' => ! empty($validated['education_point_id']) ? $validated['education_point_id'] : null,
            'title' => $validated['title'],
            'caption' => $validated['caption'],
            'category' => $validated['category'],
            'contributor_name' => $validated['contributor_name'],
            'contributor_origin' => $validated['contributor_origin'] ?? null,
            'captured_at' => $validated['captured_at'] ?? $visualGallery->captured_at,
        ]);

        $removedIds = $validated['removed_image_ids'] ?? [];
        if (! empty($removedIds)) {
            $toRemove = $visualGallery->images()->whereIn('id', $removedIds)->get();
            foreach ($toRemove as $img) {
                $this->imageOptimizer->deleteLocal($img->image_path);
                $img->delete();
            }
        }

        $newFiles = $request->file('images', []);
        if (! empty($newFiles)) {
            $nextOrder = ((int) $visualGallery->images()->max('sort_order')) + 1;
            foreach ($newFiles as $file) {
                $path = $this->imageOptimizer->storeAsWebp($file, 'galleries/official');
                VisualGalleryImage::create([
                    'visual_gallery_id' => $visualGallery->id,
                    'image_path' => $path,
                    'sort_order' => $nextOrder++,
                ]);
            }
        }

        $firstImage = $visualGallery->images()->orderBy('sort_order')->orderBy('id')->first();
        if ($firstImage && $visualGallery->image_path !== $firstImage->image_path) {
            $visualGallery->update(['image_path' => $firstImage->image_path]);
        }

        return redirect()
            ->route('admin.galeri-resmi.index')
            ->with('success', 'Dokumentasi resmi berhasil diperbarui.');
    }

    public function destroy(VisualGallery $visualGallery): RedirectResponse
    {
        abort_if($visualGallery->source_type !== 'official', 404);

        $visualGallery->load('images');
        foreach ($visualGallery->images as $img) {
            $this->imageOptimizer->deleteLocal($img->image_path);
        }
        $this->imageOptimizer->deleteLocal($visualGallery->image_path);

        $visualGallery->delete();

        return redirect()
            ->route('admin.galeri-resmi.index')
            ->with('success', 'Dokumentasi resmi beserta seluruh fotonya berhasil dihapus.');
    }
}
