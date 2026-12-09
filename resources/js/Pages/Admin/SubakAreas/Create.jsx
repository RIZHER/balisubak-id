import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import SubakAreaForm from './SubakAreaForm';

export default function Create() {
    return (
        <AdminLayout title="Kawasan Subak / Tambah">
            <Head title="Tambah Kawasan Subak" />

            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Admin / Kawasan Subak / Tambah
                    </p>
                    <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                        Tambah Kawasan Subak
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Lengkapi profil kawasan, narasi Palemahan & Pawongan, serta titik pusat peta.
                    </p>
                </div>

                <SubakAreaForm mode="create" />
            </div>
        </AdminLayout>
    );
}
