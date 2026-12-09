<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFeedbackRequest;
use App\Models\VisitorFeedback;
use Illuminate\Http\RedirectResponse;

class FeedbackController extends Controller
{
    public function store(StoreFeedbackRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        VisitorFeedback::create([
            'subak_area_id' => $validated['subak_area_id'],
            'education_point_id' => ! empty($validated['education_point_id']) ? $validated['education_point_id'] : null,
            'visitor_name' => $validated['visitor_name'],
            'origin' => $validated['origin'] ?? null,
            'message' => $validated['message'],
            'rating' => $validated['rating'],
            'is_visible' => true,
            'is_reviewed' => false,
        ]);

        return back()->with('success', 'Terima kasih! Umpan balik dan rating kamu sudah tercatat di Buku Tamu.');
    }
}
