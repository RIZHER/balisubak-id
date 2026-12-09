<?php

namespace App\Http\Requests;

use App\Models\EducationPoint;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEducationPointRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'subak_area_id' => ['required', 'exists:subak_areas,id'],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in(EducationPoint::CATEGORIES)],
            'description' => ['required', 'string', 'max:3000'],
            'visitor_ethics' => ['nullable', 'string', 'max:2000'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'subak_area_id.required' => 'Kawasan Subak induk wajib dipilih.',
            'name.required' => 'Nama titik edukasi wajib diisi.',
            'category.required' => 'Kategori pin peta wajib dipilih.',
            'description.required' => 'Penjelasan edukatif wajib diisi.',
            'latitude.required' => 'Koordinat latitude wajib diisi.',
            'longitude.required' => 'Koordinat longitude wajib diisi.',
            'thumbnail.image' => 'Thumbnail harus berupa gambar valid.',
            'thumbnail.mimes' => 'Format gambar harus JPG, PNG, atau WebP.',
            'thumbnail.max' => 'Ukuran gambar maksimal 10 MB.',
        ];
    }
}
