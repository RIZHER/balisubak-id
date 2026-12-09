import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, MapPin, Star } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Button } from '@/Components/ui/button';
import { formatRating } from '@/lib/constants';

export default function Home({ stats, featuredSubaks }) {
    const statItems = [
        { value: String(stats.subakCount).padStart(2, '0'), label: 'Kawasan Subak' },
        { value: String(stats.educationPointCount).padStart(2, '0'), label: 'Titik edukasi' },
        { value: String(stats.officialGalleryCount).padStart(2, '0'), label: 'Dokumentasi resmi' },
        { value: String(stats.visitorPostCount).padStart(2, '0'), label: 'Kontribusi pengunjung' },
    ];

    return (
        <PublicLayout>
            <Head title="Menjelajah Harmoni Alam & Budaya Subak Bali" />

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-stone-900">
                <img
                    src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1800&q=80"
                    alt="Terasering Subak Jatiluwih Bali"
                    className="absolute inset-0 h-full w-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-900/25" />

                <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center rounded-full bg-amber-100/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-900 shadow-sm">
                            Warisan Budaya Hidup · Bali
                        </span>
                        <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                            Menjelajah Harmoni Alam & Budaya Subak Bali
                        </h1>
                        <p className="mt-5 text-base leading-relaxed text-stone-200 sm:text-lg max-w-xl">
                            Kenali cara air, sawah, dan masyarakat Bali saling terhubung. Mulai dari peta interaktif, lalu temukan cerita di balik setiap terasering.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Button
                                asChild
                                className="h-11 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold px-6 shadow-md"
                            >
                                <Link href={route('public.map')}>
                                    Jelajahi Peta
                                    <ArrowUpRight className="ml-1.5 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="secondary"
                                className="h-11 rounded-lg bg-white text-stone-900 hover:bg-stone-100 font-semibold px-6 shadow-md"
                            >
                                <Link href={route('public.ethics')}>Panduan Kunjungan</Link>
                            </Button>
                        </div>

                        <p className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-stone-300/90">
                            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                            Jatiluwih · Tabanan, Bali
                        </p>
                    </div>
                </div>
            </section>

            {/* Dynamic Stats Bar */}
            <section className="border-b border-stone-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                        {statItems.map((item) => (
                            <div key={item.label}>
                                <p className="font-serif text-3xl font-bold text-stone-900">
                                    {item.value}
                                </p>
                                <p className="mt-1 text-xs sm:text-sm font-medium text-stone-500">
                                    {item.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 01: Filosofi Tri Hita Karana */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    01 / Filosofi Subak
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                    Harmoni yang menghidupi sawah
                </h2>
                <p className="mt-2 text-sm sm:text-base text-stone-600">
                    Dua nilai Tri Hita Karana yang bisa kamu kenali selama menjelajah kawasan ekowisata Subak.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-7">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                            01 / Harmoni dengan Alam
                        </p>
                        <h3 className="mt-2 font-serif text-2xl font-bold text-stone-900">
                            Palemahan
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                            Ikuti aliran air dari bendung (empelan) dan temuku hingga ke setiap petak sawah, serta kenali peran sistem irigasi Subak dalam menjaga keseimbangan ekosistem pertanian Bali.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-7">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
                            02 / Harmoni Antarmanusia
                        </p>
                        <h3 className="mt-2 font-serif text-2xl font-bold text-stone-900">
                            Pawongan
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                            Kenali peran pekaseh, krama subak, petani, dan Pokdarwis. Hargai ruang kerja mereka, patuhi etika berkunjung, dan bagikan pengalaman visualmu secara bijak.
                        </p>
                    </div>
                </div>
            </section>

            {/* Section 02: Kawasan Subak Unggulan */}
            <section className="bg-white border-y border-stone-200/80">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                                02 / Destinasi
                            </p>
                            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                                Kawasan Subak unggulan
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-stone-600">
                                Jelajahi kawasan percontohan lengkap dengan peta titik edukasi dan galeri dokumentasi.
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            className="h-10 rounded-lg border-stone-200 bg-white text-stone-800 hover:bg-stone-50"
                        >
                            <Link href={route('public.map')}>
                                Lihat di Peta
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
                        {featuredSubaks.map((subak) => (
                            <Link
                                key={subak.id}
                                href={route('public.subak.show', subak.slug)}
                                className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:border-emerald-200 flex flex-col"
                            >
                                <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                                    <img
                                        src={subak.cover_image_url}
                                        alt={subak.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <div className="flex flex-1 flex-col p-6">
                                    <h3 className="font-serif text-xl font-bold text-stone-900 group-hover:text-emerald-800 transition-colors">
                                        {subak.name}
                                    </h3>
                                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                                        {subak.district} · {subak.regency}
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                                            {formatRating(subak.visible_feedbacks_avg_rating)} ·{' '}
                                            {subak.visible_feedbacks_count} ulasan
                                        </span>
                                        <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600">
                                            {subak.education_points_count} titik edukasi
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm leading-relaxed text-stone-600 line-clamp-2 flex-1">
                                        {subak.summary}
                                    </p>

                                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                                        Jelajahi kawasan
                                        <ArrowRight className="h-4 w-4" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Section 03: Ajakan Menjaga Subak */}
            <section className="bg-emerald-50/80 border-b border-emerald-100">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            03 / Sebelum Berangkat
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                            Berkunjung tanpa mengganggu
                        </h2>
                        <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-stone-600">
                            Pilih jalur trekking yang ditandai, jaga kebersihan saluran air, dan hormati area sakral serta kegiatan para petani di lapangan.
                        </p>
                        <Button
                            asChild
                            className="mt-6 h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6"
                        >
                            <Link href={route('public.ethics')}>
                                Baca Etika Kunjungan
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
