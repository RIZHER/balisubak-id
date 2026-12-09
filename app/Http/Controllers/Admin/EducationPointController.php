<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEducationPointRequest;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Services\ImageOptimizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EducationPointController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $subakAreaId = $request->string('subak_area_id')->toString();
        $category = $request->string('category')->toString();

        $educationPoints = EducationPoint::query()
            ->with('subakArea:id,name,slug')
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->when($subakAreaId !== '' && $subakAreaId !== 'all', fn ($q) => $q->where('subak_area_id', $subakAreaId))
            ->when($category !== '' && $category !== 'all', fn ($q) => $q->where('category', $category))
            ->latest()
            ->get();

        $subakAreas = SubakArea::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Admin/EducationPoints/Index', [
            'educationPoints' => $educationPoints,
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
        $subakAreas = SubakArea::orderBy('name')->get(['id', 'name', 'latitude', 'longitude']);

        return Inertia::render('Admin/EducationPoints/Create', [
            'subakAreas' => $subakAreas,
        ]);
    }

    public function store(StoreEducationPointRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $thumbnailPath = null;
        if ($request->hasFile('thumbnail')) {
            $thumbnailPath = $this->imageOptimizer->storeAsWebp($request->file('thumbnail'), 'education-points');
        }

        EducationPoint::create([
            'subak_area_id' => $validated['subak_area_id'],
            'name' => $validated['name'],
            'category' => $validated['category'],
            'description' => $validated['description'],
            'visitor_ethics' => $validated['visitor_ethics'] ?? null,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'thumbnail' => $thumbnailPath,
        ]);

        return redirect()
            ->route('admin.titik-edukasi.index')
            ->with('success', 'Titik edukasi berhasil ditambahkan.');
    }

    public function edit(EducationPoint $educationPoint): Response
    {
        $subakAreas = SubakArea::orderBy('name')->get(['id', 'name', 'latitude', 'longitude']);

        return Inertia::render('Admin/EducationPoints/Edit', [
            'educationPoint' => $educationPoint,
            'subakAreas' => $subakAreas,
        ]);
    }

    public function update(StoreEducationPointRequest $request, EducationPoint $educationPoint): RedirectResponse
    {
        $validated = $request->validated();

        $data = [
            'subak_area_id' => $validated['subak_area_id'],
            'name' => $validated['name'],
            'category' => $validated['category'],
            'description' => $validated['description'],
            'visitor_ethics' => $validated['visitor_ethics'] ?? null,
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
        ];

        if ($request->hasFile('thumbnail')) {
            $this->imageOptimizer->deleteLocal($educationPoint->thumbnail);
            $data['thumbnail'] = $this->imageOptimizer->storeAsWebp($request->file('thumbnail'), 'education-points');
        }

        $educationPoint->update($data);

        return redirect()
            ->route('admin.titik-edukasi.index')
            ->with('success', 'Titik edukasi berhasil diperbarui.');
    }

    public function destroy(EducationPoint $educationPoint): RedirectResponse
    {
        $this->imageOptimizer->deleteLocal($educationPoint->thumbnail);
        $educationPoint->delete();

        return redirect()
            ->route('admin.titik-edukasi.index')
            ->with('success', 'Titik edukasi berhasil dihapus.');
    }
}
