<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\VisualGallery;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function index(Request $request): Response
    {
        $subakId = $request->string('subak')->toString();
        $category = $request->string('category')->toString();
        $source = $request->string('source')->toString();

        $galleries = VisualGallery::published()
            ->whereHas('subakArea', fn ($q) => $q->published())
            ->with(['subakArea:id,name,slug', 'educationPoint:id,name', 'images'])
            ->when($subakId !== '' && $subakId !== 'all', fn ($q) => $q->where('subak_area_id', $subakId))
            ->when($category !== '' && $category !== 'all', fn ($q) => $q->where('category', $category))
            ->when($source !== '' && $source !== 'all', fn ($q) => $q->where('source_type', $source))
            ->latest()
            ->get();

        $subakAreas = SubakArea::published()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $educationPoints = EducationPoint::whereHas('subakArea', fn ($q) => $q->published())
            ->orderBy('name')
            ->get(['id', 'subak_area_id', 'name']);

        return Inertia::render('Public/Gallery', [
            'galleries' => $galleries,
            'subakAreas' => $subakAreas,
            'educationPoints' => $educationPoints,
            'filters' => [
                'subak' => $subakId ?: 'all',
                'category' => $category ?: 'all',
                'source' => $source ?: 'all',
            ],
        ]);
    }
}
