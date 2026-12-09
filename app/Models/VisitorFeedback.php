<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VisitorFeedback extends Model
{
    use HasFactory;

    protected $table = 'visitor_feedbacks';

    protected $fillable = [
        'subak_area_id',
        'education_point_id',
        'visitor_name',
        'origin',
        'message',
        'rating',
        'is_visible',
        'is_reviewed',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'is_visible' => 'boolean',
            'is_reviewed' => 'boolean',
        ];
    }

    public function subakArea(): BelongsTo
    {
        return $this->belongsTo(SubakArea::class);
    }

    public function educationPoint(): BelongsTo
    {
        return $this->belongsTo(EducationPoint::class);
    }

    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_visible', true);
    }

    public function scopeUnreviewed(Builder $query): Builder
    {
        return $query->where('is_reviewed', false);
    }
}
