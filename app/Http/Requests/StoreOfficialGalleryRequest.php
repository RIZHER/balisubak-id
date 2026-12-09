<?php

namespace App\Http\Requests;

use App\Models\VisualGallery;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreOfficialGalleryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        $isUpdate = (bool) $this->route('visualGallery');

        return [
            'subak_area_id' => ['required', 'exists:subak_areas,id'],
            'education_point_id' => ['nullable', 'exists:education_points,id'],
            'title' => ['required', 'string', 'max:255'],
            'caption' => ['required', 'string', 'max:2000'],
            'category' => ['required', Rule::in(VisualGallery::CATEGORIES)],
            'contributor_name' => ['required', 'string', 'max:150'],
            'contributor_origin' => ['nullable', 'string', 'max:150'],
            'captured_at' => ['nullable', 'date'],
            'images' => [$isUpdate ? 'nullable' : 'required', 'array', 'min:1', 'max:10'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
            'removed_image_ids' => ['nullable', 'array'],
            'removed_image_ids.*' => ['integer', 'exists:visual_gallery_images,id'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            /** @var VisualGallery|null $gallery */
            $gallery = $this->route('visualGallery');
            if (! $gallery) {
                return;
            }

            $existingCount = $gallery->images()->count();
            $removedIds = collect($this->input('removed_image_ids', []))->map(fn ($id) => (int) $id);
            $remainingCount = $gallery->images()
                ->whereNotIn('id', $removedIds)
                ->count();
            $newCount = count($this->file('images', []));

            if ($existingCount > 0 && ($remainingCount + $newCount) < 1) {
                $validator->errors()->add('images', 'Minimal harus tersisa 1 foto pada dokumentasi ini.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'subak_area_id.required' => 'Kawasan Subak wajib dipilih.',
            'title.required' => 'Judul dokumentasi wajib diisi.',
            'caption.required' => 'Narasi edukatif / caption wajib diisi.',
            'category.required' => 'Kategori visual wajib dipilih.',
            'contributor_name.required' => 'Nama fotografer / pengelola wajib diisi.',
            'images.required' => 'Unggah minimal 1 foto dokumentasi.',
            'images.min' => 'Unggah minimal 1 foto dokumentasi.',
            'images.max' => 'Maksimal 10 foto dalam satu dokumentasi resmi.',
            'images.*.image' => 'Semua file yang diunggah harus berupa gambar valid.',
            'images.*.mimes' => 'Format foto harus JPG, PNG, atau WebP.',
            'images.*.max' => 'Ukuran setiap foto maksimal 10 MB.',
        ];
    }
}
