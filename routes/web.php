<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EducationPointController;
use App\Http\Controllers\Admin\FeedbackModerationController;
use App\Http\Controllers\Admin\GeocodeController;
use App\Http\Controllers\Admin\OfficialGalleryController;
use App\Http\Controllers\Admin\SubakAreaController;
use App\Http\Controllers\Admin\VisitorPostModerationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Public\EthicsController;
use App\Http\Controllers\Public\FeedbackController;
use App\Http\Controllers\Public\GalleryController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\MapController;
use App\Http\Controllers\Public\SubakController;
use App\Http\Controllers\Public\VisitorPostController;
use Illuminate\Support\Facades\Route;

// Public Routes (Tanpa Login)
Route::get('/', [HomeController::class, 'index'])->name('public.home');
Route::get('/peta', [MapController::class, 'index'])->name('public.map');
Route::get('/subak/{slug}', [SubakController::class, 'show'])->name('public.subak.show');
Route::get('/galeri', [GalleryController::class, 'index'])->name('public.gallery');
Route::get('/etika-kunjungan', [EthicsController::class, 'index'])->name('public.ethics');

Route::post('/kontribusi-foto', [VisitorPostController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('public.visitor-posts.store');

Route::post('/umpan-balik', [FeedbackController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('public.feedbacks.store');

// Redirect /dashboard ke /admin/dashboard
Route::get('/dashboard', fn () => redirect()->route('admin.dashboard'))
    ->middleware(['auth'])
    ->name('dashboard');

// Admin Routes (Wajib Login)
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth'])
    ->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/geocode', [GeocodeController::class, 'search'])
            ->middleware('throttle:30,1')
            ->name('geocode');

        Route::resource('subak', SubakAreaController::class)
            ->parameters(['subak' => 'subakArea'])
            ->except(['show']);

        Route::resource('titik-edukasi', EducationPointController::class)
            ->parameters(['titik-edukasi' => 'educationPoint'])
            ->except(['show']);

        Route::resource('galeri-resmi', OfficialGalleryController::class)
            ->parameters(['galeri-resmi' => 'visualGallery'])
            ->except(['show']);

        Route::get('/postingan-pengunjung', [VisitorPostModerationController::class, 'index'])
            ->name('postingan-pengunjung.index');
        Route::patch('/postingan-pengunjung/{gallery}/review', [VisitorPostModerationController::class, 'markReviewed'])
            ->name('postingan-pengunjung.review');
        Route::patch('/postingan-pengunjung/{gallery}/toggle-status', [VisitorPostModerationController::class, 'toggleStatus'])
            ->name('postingan-pengunjung.toggle-status');
        Route::delete('/postingan-pengunjung/{gallery}', [VisitorPostModerationController::class, 'destroy'])
            ->name('postingan-pengunjung.destroy');

        Route::get('/umpan-balik', [FeedbackModerationController::class, 'index'])
            ->name('umpan-balik.index');
        Route::patch('/umpan-balik/{feedback}/review', [FeedbackModerationController::class, 'markReviewed'])
            ->name('umpan-balik.review');
        Route::patch('/umpan-balik/{feedback}/toggle-visibility', [FeedbackModerationController::class, 'toggleVisibility'])
            ->name('umpan-balik.toggle-visibility');
        Route::delete('/umpan-balik/{feedback}', [FeedbackModerationController::class, 'destroy'])
            ->name('umpan-balik.destroy');
    });

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
