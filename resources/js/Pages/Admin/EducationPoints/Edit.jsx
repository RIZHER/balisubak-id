import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import EducationPointForm from './EducationPointForm';

export default function Edit({ educationPoint, subakAreas }) {
    return (
        <AdminLayout breadcrumb="Titik Edukasi">
            <Head title={`Edit ${educationPoint.name}`} />

            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Admin / Titik Edukasi / Edit
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Edit Titik Edukasi
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Perbarui deskripsi, kategori pin, catatan etika, atau posisi titik pada peta.
                </p>
            </div>

            <EducationPointForm
                educationPoint={educationPoint}
                subakAreas={subakAreas}
                mode="edit"
            />
        </AdminLayout>
    );
}
