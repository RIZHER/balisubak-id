<?php

namespace App\Http\Requests;

use App\Models\VisualGallery;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVisitorPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subak_area_id' => ['required', 'exists:subak_areas,id'],
            'education_point_id' => ['nullable', 'exists:education_points,id'],
            'title' => ['required', 'string', 'max:255'],
            'caption' => ['required', 'string', 'max:1500'],
            'category' => ['required', Rule::in(VisualGallery::CATEGORIES)],
            'contributor_name' => ['required', 'string', 'max:150'],
            'contributor_origin' => ['nullable', 'string', 'max:150'],
            'images' => ['required', 'array', 'min:1', 'max:8'],
            'images.*' => ['required', 'image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'subak_area_id.required' => 'Silakan pilih kawasan Subak.',
            'title.required' => 'Judul foto wajib diisi.',
            'caption.required' => 'Cerita atau caption singkat wajib diisi.',
            'category.required' => 'Kategori foto wajib dipilih.',
            'contributor_name.required' => 'Nama kontributor wajib diisi.',
            'images.required' => 'Silakan pilih minimal 1 foto dari perangkat kamu.',
            'images.min' => 'Silakan pilih minimal 1 foto dari perangkat kamu.',
            'images.max' => 'Maksimal 8 foto dalam sekali kiriman.',
            'images.*.image' => 'Semua file yang diunggah harus berupa gambar.',
            'images.*.mimes' => 'Format foto harus JPG, PNG, atau WebP.',
            'images.*.max' => 'Ukuran setiap foto maksimal 10 MB.',
        ];
    }
}
