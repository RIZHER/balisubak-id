<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class SubakArea extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'regency',
        'district',
        'summary',
        'palemahan_info',
        'pawongan_info',
        'latitude',
        'longitude',
        'trekking_route',
        'conservation_zone',
        'cover_image',
        'is_published',
    ];

    protected $appends = [
        'cover_image_url',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'trekking_route' => 'array',
            'conservation_zone' => 'array',
            'is_published' => 'boolean',
        ];
    }

    protected function coverImageUrl(): Attribute
    {
        return Attribute::get(function (): ?string {
            if (! $this->cover_image) {
                return null;
            }

            if (str_starts_with($this->cover_image, 'http://') || str_starts_with($this->cover_image, 'https://') || str_starts_with($this->cover_image, '/')) {
                return $this->cover_image;
            }

            return Storage::disk('public')->url($this->cover_image);
        });
    }

    public function educationPoints(): HasMany
    {
        return $this->hasMany(EducationPoint::class);
    }

    public function visualGalleries(): HasMany
    {
        return $this->hasMany(VisualGallery::class);
    }

    public function officialGalleries(): HasMany
    {
        return $this->hasMany(VisualGallery::class)
            ->where('source_type', 'official')
            ->where('status', 'published');
    }

    public function visitorPosts(): HasMany
    {
        return $this->hasMany(VisualGallery::class)
            ->where('source_type', 'visitor')
            ->where('status', 'published');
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

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
