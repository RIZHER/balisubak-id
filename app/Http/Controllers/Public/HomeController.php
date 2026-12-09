<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\VisualGallery;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $featuredSubaks = SubakArea::published()
            ->withCount(['educationPoints', 'visibleFeedbacks'])
            ->withAvg('visibleFeedbacks', 'rating')
            ->orderBy('id')
            ->get();

        $stats = [
            'subakCount' => SubakArea::published()->count(),
            'educationPointCount' => EducationPoint::whereHas('subakArea', fn ($q) => $q->published())->count(),
            'officialGalleryCount' => VisualGallery::official()->published()->count(),
            'visitorPostCount' => VisualGallery::visitor()->published()->count(),
        ];

        return Inertia::render('Public/Home', [
            'stats' => $stats,
            'featuredSubaks' => $featuredSubaks,
        ]);
    }
}
