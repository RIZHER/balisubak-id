<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubakArea;
use App\Models\VisitorFeedback;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeedbackModerationController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $subakAreaId = $request->string('subak_area_id')->toString();
        $statusFilter = $request->string('status', 'all')->toString();

        $feedbacks = VisitorFeedback::query()
            ->with(['subakArea:id,name', 'educationPoint:id,name'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('visitor_name', 'like', "%{$search}%")
                        ->orWhere('origin', 'like', "%{$search}%")
                        ->orWhere('message', 'like', "%{$search}%");
                });
            })
            ->when($subakAreaId !== '' && $subakAreaId !== 'all', fn ($q) => $q->where('subak_area_id', $subakAreaId))
            ->when($statusFilter === 'unreviewed', fn ($q) => $q->where('is_reviewed', false))
            ->when($statusFilter === 'visible', fn ($q) => $q->where('is_visible', true))
            ->when($statusFilter === 'hidden', fn ($q) => $q->where('is_visible', false))
            ->orderBy('is_reviewed')
            ->latest()
            ->get();

        $counts = [
            'all' => VisitorFeedback::count(),
            'unreviewed' => VisitorFeedback::where('is_reviewed', false)->count(),
            'visible' => VisitorFeedback::where('is_visible', true)->count(),
            'hidden' => VisitorFeedback::where('is_visible', false)->count(),
        ];

        return Inertia::render('Admin/Feedbacks/Index', [
            'feedbacks' => $feedbacks,
            'counts' => $counts,
            'subakAreas' => SubakArea::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'subak_area_id' => $subakAreaId ?: 'all',
                'status' => $statusFilter ?: 'all',
            ],
        ]);
    }

    public function markReviewed(VisitorFeedback $feedback): RedirectResponse
    {
        $feedback->update([
            'is_reviewed' => true,
        ]);

        return back()->with('success', 'Umpan balik ditandai sudah dibaca.');
    }

    public function toggleVisibility(VisitorFeedback $feedback): RedirectResponse
    {
        $nextVisibility = ! $feedback->is_visible;

        $feedback->update([
            'is_visible' => $nextVisibility,
            'is_reviewed' => true,
        ]);

        $message = $nextVisibility
            ? 'Umpan balik ditampilkan kembali di Buku Tamu publik.'
            : 'Umpan balik disembunyikan dari Buku Tamu publik.';

        return back()->with('success', $message);
    }

    public function destroy(VisitorFeedback $feedback): RedirectResponse
    {
        $feedback->delete();

        return back()->with('success', 'Umpan balik berhasil dihapus.');
    }
}
