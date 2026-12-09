<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class VisualGallery extends Model
{
    use HasFactory;

    public const CATEGORIES = [
        'lanskap',
        'irigasi',
        'aktivitas_petani',
        'ekosistem',
    ];

    protected $with = [
        'images',
    ];

    protected $fillable = [
        'subak_area_id',
        'education_point_id',
        'source_type',
        'title',
        'caption',
        'category',
        'image_path',
        'contributor_name',
        'contributor_origin',
        'captured_at',
        'status',
        'is_reviewed',
    ];

    protected $appends = [
        'image_url',
        'all_image_urls',
    ];

    protected function casts(): array
    {
        return [
            'captured_at' => 'date:Y-m-d',
            'is_reviewed' => 'boolean',
        ];
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            $path = $this->image_path;
            if (! $path && $this->relationLoaded('images') && $this->images->isNotEmpty()) {
                $path = $this->images->first()->image_path;
            }

            if (! $path) {
                return null;
            }

            if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
                return $path;
            }

            return Storage::disk('public')->url($path);
        });
    }

    protected function allImageUrls(): Attribute
    {
        return Attribute::get(function (): array {
            if ($this->relationLoaded('images') && $this->images->isNotEmpty()) {
                return $this->images->pluck('image_url')->filter()->values()->all();
            }

            return $this->image_url ? [$this->image_url] : [];
        });
    }

    public function subakArea(): BelongsTo
    {
        return $this->belongsTo(SubakArea::class);
    }

    public function educationPoint(): BelongsTo
    {
        return $this->belongsTo(EducationPoint::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(VisualGalleryImage::class)->orderBy('sort_order')->orderBy('id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function scopeOfficial(Builder $query): Builder
    {
        return $query->where('source_type', 'official');
    }

    public function scopeVisitor(Builder $query): Builder
    {
        return $query->where('source_type', 'visitor');
    }

    public function scopeUnreviewed(Builder $query): Builder
    {
        return $query->where('is_reviewed', false);
    }
}
