import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, Home, RefreshCw, ShieldAlert } from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';
import { Button } from '@/Components/ui/button';

const ERROR_COPY = {
    403: {
        badge: '403 · Akses Dibatasi',
        title: 'Kamu tidak memiliki izin untuk halaman ini',
        description:
            'Halaman atau tindakan ini hanya tersedia bagi pengelola Subak yang memiliki hak akses.',
        icon: ShieldAlert,
    },
    404: {
        badge: '404 · Tidak Ditemukan',
        title: 'Halaman yang kamu cari tidak ditemukan',
        description:
            'Tautan kawasan Subak atau halaman yang kamu buka mungkin sudah dipindahkan atau tidak tersedia.',
        icon: AlertTriangle,
    },
    500: {
        badge: '500 · Gangguan Sistem',
        title: 'Terjadi kendala sementara di server',
        description:
            'Maaf atas ketidaknyamanannya. Tim pengelola sedang menanganinya — silakan muat ulang beberapa saat lagi.',
        icon: AlertTriangle,
    },
    503: {
        badge: '503 · Pemeliharaan',
        title: 'BaliSubak.id sedang dalam pemeliharaan',
        description:
            'Kami sedang melakukan pembaruan singkat agar pengalaman menjelajah Subak semakin nyaman.',
        icon: AlertTriangle,
    },
};

export default function Error({ status = 500 }) {
    const meta = ERROR_COPY[status] || ERROR_COPY[500];
    const Icon = meta.icon;

    return (
        <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
            <Head title={`${status} — Terjadi Kendala`} />

            <header className="border-b border-stone-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                    <Link href="/">
                        <BrandLogo />
                    </Link>
                </div>
            </header>

            <main className="flex flex-1 items-center justify-center px-4 py-16">
                <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-8 sm:p-10 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100">
                        <Icon className="h-7 w-7" strokeWidth={1.75} />
                    </div>

                    <p className="mt-5 inline-flex rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                        {meta.badge}
                    </p>

                    <h1 className="mt-4 font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                        {meta.title}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                        {meta.description}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                        <Button
                            asChild
                            className="h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5"
                        >
                            <Link href="/">
                                <Home className="mr-2 h-4 w-4" />
                                Kembali ke Beranda
                            </Link>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.location.reload()}
                            className="h-11 rounded-lg border-stone-200 bg-white text-stone-700 hover:bg-stone-50 px-5"
                        >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Muat Ulang
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => window.history.back()}
                            className="h-11 rounded-lg text-stone-600"
                        >
                            <ArrowLeft className="mr-1.5 h-4 w-4" />
                            Halaman Sebelumnya
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}
