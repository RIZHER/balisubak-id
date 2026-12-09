import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import SubakAreaForm from './SubakAreaForm';

export default function Edit({ subakArea }) {
    return (
        <AdminLayout title="Kawasan Subak / Edit">
            <Head title={`Edit ${subakArea.name}`} />

            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Admin / Kawasan Subak / Edit
                    </p>
                    <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                        Edit Kawasan
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Nama, ringkasan, dan konteks kawasan ditampilkan di halaman publik.
                    </p>
                </div>

                <SubakAreaForm subakArea={subakArea} mode="edit" />
            </div>
        </AdminLayout>
    );
}
