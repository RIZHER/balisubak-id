<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\SubakArea;
use Inertia\Inertia;
use Inertia\Response;

class SubakController extends Controller
{
    public function show(string $slug): Response
    {
        $subak = SubakArea::published()
            ->where('slug', $slug)
            ->withCount('visibleFeedbacks')
            ->withAvg('visibleFeedbacks', 'rating')
            ->with([
                'educationPoints' => fn ($q) => $q
                    ->withCount('visibleFeedbacks')
                    ->withAvg('visibleFeedbacks', 'rating')
                    ->orderBy('id'),
                'officialGalleries' => fn ($q) => $q
                    ->with(['educationPoint:id,name', 'images'])
                    ->latest(),
                'visitorPosts' => fn ($q) => $q
                    ->with(['educationPoint:id,name', 'images'])
                    ->latest(),
                'visibleFeedbacks' => fn ($q) => $q
                    ->with('educationPoint:id,name')
                    ->latest(),
            ])
            ->firstOrFail();

        return Inertia::render('Public/SubakDetail', [
            'subak' => $subak,
        ]);
    }
}
