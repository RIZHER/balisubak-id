<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubakArea;
use App\Models\VisualGallery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VisitorPostModerationController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $subakAreaId = $request->string('subak_area_id')->toString();
        $statusFilter = $request->string('status', 'all')->toString();

        $posts = VisualGallery::visitor()
            ->with(['subakArea:id,name', 'educationPoint:id,name', 'images'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('contributor_name', 'like', "%{$search}%")
                        ->orWhere('contributor_origin', 'like', "%{$search}%");
                });
            })
            ->when($subakAreaId !== '' && $subakAreaId !== 'all', fn ($q) => $q->where('subak_area_id', $subakAreaId))
            ->when($statusFilter === 'unreviewed', fn ($q) => $q->where('is_reviewed', false)->where('status', 'published'))
            ->when($statusFilter === 'reviewed', fn ($q) => $q->where('is_reviewed', true)->where('status', 'published'))
            ->when($statusFilter === 'hidden', fn ($q) => $q->where('status', 'hidden'))
            ->orderBy('is_reviewed')
            ->latest()
            ->get();

        $counts = [
            'all' => VisualGallery::visitor()->count(),
            'unreviewed' => VisualGallery::visitor()->where('is_reviewed', false)->where('status', 'published')->count(),
            'reviewed' => VisualGallery::visitor()->where('is_reviewed', true)->where('status', 'published')->count(),
            'hidden' => VisualGallery::visitor()->where('status', 'hidden')->count(),
        ];

        return Inertia::render('Admin/VisitorPosts/Index', [
            'posts' => $posts,
            'counts' => $counts,
            'subakAreas' => SubakArea::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'subak_area_id' => $subakAreaId ?: 'all',
                'status' => $statusFilter ?: 'all',
            ],
        ]);
    }

    public function markReviewed(VisualGallery $gallery): RedirectResponse
    {
        abort_if($gallery->source_type !== 'visitor', 404);

        $gallery->update([
            'is_reviewed' => true,
        ]);

        return back()->with('success', 'Postingan ditandai aman dan sudah ditinjau.');
    }

    public function toggleStatus(VisualGallery $gallery): RedirectResponse
    {
        abort_if($gallery->source_type !== 'visitor', 404);

        $nextStatus = $gallery->status === 'published' ? 'hidden' : 'published';

        $gallery->update([
            'status' => $nextStatus,
            'is_reviewed' => true,
        ]);

        $message = $nextStatus === 'hidden'
            ? 'Postingan pengunjung disembunyikan dari tampilan publik.'
            : 'Postingan pengunjung ditampilkan kembali di publik.';

        return back()->with('success', $message);
    }

    public function destroy(VisualGallery $gallery): RedirectResponse
    {
        abort_if($gallery->source_type !== 'visitor', 404);

        $gallery->load('images');
        foreach ($gallery->images as $img) {
            $this->deleteLocalFile($img->image_path);
        }
        $this->deleteLocalFile($gallery->image_path);

        $gallery->delete();

        return back()->with('success', 'Postingan pengunjung beserta seluruh fotonya berhasil dihapus permanen.');
    }

    private function deleteLocalFile(?string $path): void
    {
        if ($path && ! str_starts_with($path, 'http://') && ! str_starts_with($path, 'https://') && ! str_starts_with($path, '/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
