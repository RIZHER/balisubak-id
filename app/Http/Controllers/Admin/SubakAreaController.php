<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubakAreaRequest;
use App\Models\SubakArea;
use App\Services\ImageOptimizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SubakAreaController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $subakAreas = SubakArea::query()
            ->withCount(['educationPoints', 'visualGalleries', 'visitorFeedbacks'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('regency', 'like', "%{$search}%")
                        ->orWhere('district', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->get();

        return Inertia::render('Admin/SubakAreas/Index', [
            'subakAreas' => $subakAreas,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/SubakAreas/Create');
    }

    public function store(StoreSubakAreaRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $slug = ! empty($validated['slug']) ? $validated['slug'] : Str::slug($validated['name']);
        $originalSlug = $slug;
        $counter = 1;
        while (SubakArea::where('slug', $slug)->exists()) {
            $slug = "{$originalSlug}-{$counter}";
            $counter++;
        }

        $coverPath = null;
        if ($request->hasFile('cover_image')) {
            $coverPath = $this->imageOptimizer->storeAsWebp($request->file('cover_image'), 'subak-covers');
        }

        SubakArea::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'regency' => $validated['regency'],
            'district' => $validated['district'],
            'summary' => $validated['summary'],
            'palemahan_info' => $validated['palemahan_info'],
            'pawongan_info' => $validated['pawongan_info'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'trekking_route' => ! empty($validated['trekking_route']) ? json_decode($validated['trekking_route'], true) : null,
            'conservation_zone' => ! empty($validated['conservation_zone']) ? json_decode($validated['conservation_zone'], true) : null,
            'cover_image' => $coverPath,
            'is_published' => $request->boolean('is_published', true),
        ]);

        return redirect()
            ->route('admin.subak.index')
            ->with('success', 'Kawasan Subak berhasil ditambahkan.');
    }

    public function edit(SubakArea $subakArea): Response
    {
        return Inertia::render('Admin/SubakAreas/Edit', [
            'subakArea' => $subakArea,
        ]);
    }

    public function update(StoreSubakAreaRequest $request, SubakArea $subakArea): RedirectResponse
    {
        $validated = $request->validated();

        $data = [
            'name' => $validated['name'],
            'slug' => ! empty($validated['slug']) ? $validated['slug'] : Str::slug($validated['name']),
            'regency' => $validated['regency'],
            'district' => $validated['district'],
            'summary' => $validated['summary'],
            'palemahan_info' => $validated['palemahan_info'],
            'pawongan_info' => $validated['pawongan_info'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'is_published' => $request->boolean('is_published', true),
        ];

        if ($request->has('trekking_route')) {
            $data['trekking_route'] = ! empty($validated['trekking_route'])
                ? json_decode($validated['trekking_route'], true)
                : null;
        }

        if ($request->has('conservation_zone')) {
            $data['conservation_zone'] = ! empty($validated['conservation_zone'])
                ? json_decode($validated['conservation_zone'], true)
                : null;
        }

        if ($request->hasFile('cover_image')) {
            $this->imageOptimizer->deleteLocal($subakArea->cover_image);
            $data['cover_image'] = $this->imageOptimizer->storeAsWebp($request->file('cover_image'), 'subak-covers');
        }

        $subakArea->update($data);

        return redirect()
            ->route('admin.subak.index')
            ->with('success', 'Perubahan kawasan Subak berhasil disimpan.');
    }

    public function destroy(SubakArea $subakArea): RedirectResponse
    {
        $this->imageOptimizer->deleteLocal($subakArea->cover_image);
        $subakArea->delete();

        return redirect()
            ->route('admin.subak.index')
            ->with('success', 'Kawasan Subak berhasil dihapus.');
    }
}
