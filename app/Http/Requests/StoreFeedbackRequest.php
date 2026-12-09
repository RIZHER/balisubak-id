<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFeedbackRequest extends FormRequest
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
            'visitor_name' => ['required', 'string', 'max:150'],
            'origin' => ['nullable', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
        ];
    }

    public function messages(): array
    {
        return [
            'subak_area_id.required' => 'Kawasan Subak tidak valid.',
            'visitor_name.required' => 'Nama pengunjung wajib diisi.',
            'message.required' => 'Pesan atau laporan wajib diisi.',
            'rating.required' => 'Silakan pilih rating kunjungan (1–5 bintang).',
            'rating.min' => 'Rating minimal 1 bintang.',
            'rating.max' => 'Rating maksimal 5 bintang.',
        ];
    }
}
