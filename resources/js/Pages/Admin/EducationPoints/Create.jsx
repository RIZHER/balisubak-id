import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import EducationPointForm from './EducationPointForm';

export default function Create({ subakAreas }) {
    return (
        <AdminLayout breadcrumb="Titik Edukasi">
            <Head title="Tambah Titik Edukasi" />

            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Admin / Titik Edukasi / Tambah
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Tambah Titik Edukasi
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Tambahkan penanda lokasi edukatif beserta catatan etika di kawasan Subak.
                </p>
            </div>

            <EducationPointForm subakAreas={subakAreas} mode="create" />
        </AdminLayout>
    );
}
