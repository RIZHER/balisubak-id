import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import OfficialGalleryForm from './OfficialGalleryForm';

export default function Create({ subakAreas, educationPoints }) {
    return (
        <AdminLayout breadcrumb="Dokumentasi Resmi">
            <Head title="Tambah Foto Resmi" />

            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Admin / Dokumentasi Resmi / Tambah
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Tambah Foto Resmi
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Unggah dokumentasi terkurasi dari pengelola Subak beserta narasi edukatifnya.
                </p>
            </div>

            <OfficialGalleryForm
                subakAreas={subakAreas}
                educationPoints={educationPoints}
                mode="create"
            />
        </AdminLayout>
    );
}
