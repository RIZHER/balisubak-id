<?php

namespace App\Http\Middleware;

use App\Models\VisitorFeedback;
use App\Models\VisualGallery;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'appDebug' => (bool) config('app.debug'),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'adminNotifications' => function () use ($request) {
                if (! $request->user()) {
                    return null;
                }

                $unreviewedPostsCount = VisualGallery::visitor()
                    ->unreviewed()
                    ->count();

                $unreviewedFeedbacksCount = VisitorFeedback::unreviewed()
                    ->count();

                $recentVisitorPosts = VisualGallery::visitor()
                    ->unreviewed()
                    ->with('subakArea:id,name,slug')
                    ->latest()
                    ->limit(5)
                    ->get([
                        'id',
                        'subak_area_id',
                        'title',
                        'contributor_name',
                        'contributor_origin',
                        'image_path',
                        'status',
                        'is_reviewed',
                        'created_at',
                    ]);

                return [
                    'unreviewedPostsCount' => $unreviewedPostsCount,
                    'unreviewedFeedbacksCount' => $unreviewedFeedbacksCount,
                    'totalUnreviewedCount' => $unreviewedPostsCount + $unreviewedFeedbacksCount,
                    'recentVisitorPosts' => $recentVisitorPosts,
                ];
            },
        ];
    }
}
