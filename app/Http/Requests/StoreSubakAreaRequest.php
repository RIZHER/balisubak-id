<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSubakAreaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $subakArea = $this->route('subakArea');
        $subakAreaId = is_object($subakArea) ? $subakArea->id : $subakArea;

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-z0-9-]+$/',
                Rule::unique('subak_areas', 'slug')->ignore($subakAreaId),
            ],
            'regency' => ['required', 'string', 'max:100'],
            'district' => ['required', 'string', 'max:100'],
            'summary' => ['required', 'string', 'max:2000'],
            'palemahan_info' => ['required', 'string', 'max:5000'],
            'pawongan_info' => ['required', 'string', 'max:5000'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'trekking_route' => ['nullable', 'json'],
            'conservation_zone' => ['nullable', 'json'],
            'cover_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
            'is_published' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama kawasan Subak wajib diisi.',
            'slug.unique' => 'Slug URL sudah digunakan oleh kawasan lain.',
            'slug.regex' => 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
            'regency.required' => 'Kabupaten wajib diisi.',
            'district.required' => 'Kecamatan / Desa wajib diisi.',
            'summary.required' => 'Ringkasan kawasan wajib diisi.',
            'palemahan_info.required' => 'Informasi Palemahan wajib diisi.',
            'pawongan_info.required' => 'Informasi Pawongan wajib diisi.',
            'latitude.required' => 'Koordinat latitude wajib diisi.',
            'longitude.required' => 'Koordinat longitude wajib diisi.',
            'cover_image.image' => 'Foto sampul harus berupa gambar valid.',
            'cover_image.mimes' => 'Format foto harus JPG, PNG, atau WebP.',
            'cover_image.max' => 'Ukuran foto sampul maksimal 10 MB.',
        ];
    }
}
