<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use Inertia\Inertia;
use Inertia\Response;

class MapController extends Controller
{
    public function index(): Response
    {
        $subakAreas = SubakArea::published()
            ->withCount(['educationPoints', 'visibleFeedbacks'])
            ->withAvg('visibleFeedbacks', 'rating')
            ->orderBy('id')
            ->get();

        $educationPoints = EducationPoint::whereHas('subakArea', fn ($q) => $q->published())
            ->with('subakArea:id,name,slug,regency,district')
            ->withCount('visibleFeedbacks')
            ->withAvg('visibleFeedbacks', 'rating')
            ->orderBy('id')
            ->get();

        return Inertia::render('Public/ExploreMap', [
            'subakAreas' => $subakAreas,
            'educationPoints' => $educationPoints,
        ]);
    }
}
