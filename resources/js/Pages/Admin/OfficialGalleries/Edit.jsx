import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import OfficialGalleryForm from './OfficialGalleryForm';

export default function Edit({ gallery, subakAreas, educationPoints }) {
    return (
        <AdminLayout breadcrumb="Dokumentasi Resmi">
            <Head title={`Edit ${gallery.title}`} />

            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Admin / Dokumentasi Resmi / Edit
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Edit Foto Resmi
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Perbarui judul, narasi edukatif, kategori, atau berkas foto dokumentasi resmi.
                </p>
            </div>

            <OfficialGalleryForm
                gallery={gallery}
                subakAreas={subakAreas}
                educationPoints={educationPoints}
                mode="edit"
            />
        </AdminLayout>
    );
}
