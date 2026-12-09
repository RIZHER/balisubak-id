<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class EducationPoint extends Model
{
    use HasFactory;

    public const CATEGORIES = [
        'irigasi',
        'trekking',
        'edukasi',
        'spot_foto',
        'budaya',
    ];

    protected $fillable = [
        'subak_area_id',
        'name',
        'category',
        'description',
        'visitor_ethics',
        'latitude',
        'longitude',
        'thumbnail',
    ];

    protected $appends = [
        'thumbnail_url',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }

    protected function thumbnailUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->thumbnail) {
                return null;
            }

            if (str_starts_with($this->thumbnail, 'http://') || str_starts_with($this->thumbnail, 'https://') || str_starts_with($this->thumbnail, '/')) {
                return $this->thumbnail;
            }

            return Storage::disk('public')->url($this->thumbnail);
        });
    }

    public function subakArea(): BelongsTo
    {
        return $this->belongsTo(SubakArea::class);
    }

    public function visualGalleries(): HasMany
    {
        return $this->hasMany(VisualGallery::class);
    }

    public function visitorFeedbacks(): HasMany
    {
        return $this->hasMany(VisitorFeedback::class);
    }

    public function visibleFeedbacks(): HasMany
    {
        return $this->hasMany(VisitorFeedback::class)
            ->where('is_visible', true);
    }
}
