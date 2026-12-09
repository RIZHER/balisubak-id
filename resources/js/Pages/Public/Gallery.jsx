import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Camera, Plus } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import GalleryCard from '@/Components/Gallery/GalleryCard';
import LightboxModal from '@/Components/Gallery/LightboxModal';
import VisitorPostModal from '@/Components/Gallery/VisitorPostModal';
import { Button } from '@/Components/ui/button';
import { GALLERY_CATEGORIES } from '@/lib/constants';

export default function Gallery({ galleries, subakAreas, educationPoints, filters }) {
    const [postModalOpen, setPostModalOpen] = useState(false);
    const [lightboxItem, setLightboxItem] = useState(null);

    const updateFilter = (key, value) => {
        router.get(
            route('public.gallery'),
            {
                ...filters,
                [key]: value,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <PublicLayout>
            <Head title="Galeri Dokumentasi Subak" />

            {/* Intro Banner */}
            <section className="border-b border-emerald-100 bg-emerald-50/70">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Arsip Visual Subak
                    </p>
                    <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
                        Galeri dokumentasi
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base text-stone-600">
                        Lihat Subak dari dua sudut pandang: dokumentasi resmi pengelola dan cerita visual yang dibagikan pengunjung.
                    </p>
                    <Button
                        type="button"
                        onClick={() => setPostModalOpen(true)}
                        className="mt-5 h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5 shadow-sm"
                    >
                        <Plus className="mr-1.5 h-4 w-4" />
                        Sumbang Dokumentasi
                    </Button>
                </div>
            </section>

            {/* Filter Bar & Grid */}
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={filters.subak}
                        onChange={(e) => updateFilter('subak', e.target.value)}
                        className="h-11 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium text-stone-800 shadow-2xs"
                    >
                        <option value="all">Semua kawasan</option>
                        {subakAreas.map((area) => (
                            <option key={area.id} value={area.id}>
                                {area.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.category}
                        onChange={(e) => updateFilter('category', e.target.value)}
                        className="h-11 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium text-stone-800 shadow-2xs"
                    >
                        <option value="all">Semua kategori</option>
                        {Object.entries(GALLERY_CATEGORIES).map(([key, meta]) => (
                            <option key={key} value={key}>
                                {meta.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.source}
                        onChange={(e) => updateFilter('source', e.target.value)}
                        className="h-11 rounded-xl border border-stone-200 bg-white px-4 text-sm font-medium text-stone-800 shadow-2xs"
                    >
                        <option value="all">Semua sumber foto</option>
                        <option value="official">Resmi Pengelola</option>
                        <option value="visitor">Postingan Pengunjung</option>
                    </select>

                    {(filters.subak !== 'all' ||
                        filters.category !== 'all' ||
                        filters.source !== 'all') && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.get(route('public.gallery'))}
                            className="h-11 rounded-xl text-stone-600"
                        >
                            Reset filter
                        </Button>
                    )}
                </div>

                <p className="text-xs font-medium text-stone-500">
                    {galleries.length} dokumentasi ditampilkan · Klik foto untuk melihat pratinjau layar penuh
                </p>

                {galleries.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
                        <Camera className="mx-auto h-10 w-10 text-stone-400" />
                        <h3 className="mt-3 text-base font-bold text-stone-900">
                            Belum ada dokumentasi yang cocok
                        </h3>
                        <p className="mt-1 text-sm text-stone-600">
                            Coba ubah filter di atas atau bagikan foto kunjunganmu sekarang.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {galleries.map((item) => (
                            <GalleryCard
                                key={item.id}
                                item={item}
                                onClick={(selected) => setLightboxItem(selected)}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Modals */}
            <VisitorPostModal
                open={postModalOpen}
                onOpenChange={setPostModalOpen}
                subakAreas={subakAreas}
                educationPoints={educationPoints}
            />

            <LightboxModal
                item={lightboxItem}
                onClose={() => setLightboxItem(null)}
            />
        </PublicLayout>
    );
}
