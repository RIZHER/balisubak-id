<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EducationPoint;
use App\Models\SubakArea;
use App\Models\VisitorFeedback;
use App\Models\VisualGallery;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $stats = [
            'subakCount' => SubakArea::count(),
            'educationPointCount' => EducationPoint::count(),
            'officialGalleryCount' => VisualGallery::official()->count(),
            'visitorPostCount' => VisualGallery::visitor()->count(),
            'unreviewedPostsCount' => VisualGallery::visitor()->unreviewed()->count(),
            'unreviewedFeedbacksCount' => VisitorFeedback::unreviewed()->count(),
        ];

        $recentVisitorPosts = VisualGallery::visitor()
            ->with(['subakArea:id,name,slug', 'educationPoint:id,name'])
            ->orderBy('is_reviewed')
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentVisitorPosts' => $recentVisitorPosts,
        ]);
    }
}
