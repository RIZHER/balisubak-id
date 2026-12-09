import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    BookOpen,
    Camera,
    Droplets,
    ExternalLink,
    Footprints,
    Landmark,
    Loader2,
    MessageSquarePlus,
    Plus,
    ShieldCheck,
    Star,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import MiniLocationMap from '@/Components/Map/MiniLocationMap';
import GalleryCard from '@/Components/Gallery/GalleryCard';
import LightboxModal from '@/Components/Gallery/LightboxModal';
import VisitorPostModal from '@/Components/Gallery/VisitorPostModal';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Textarea } from '@/Components/ui/textarea';
import {
    EDUCATION_CATEGORIES,
    formatIndonesianDate,
    formatRating,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS = {
    irigasi: Droplets,
    trekking: Footprints,
    edukasi: BookOpen,
    spot_foto: Camera,
    budaya: Landmark,
};

export default function SubakDetail({ subak }) {
    const [activeTab, setActiveTab] = useState('official');
    const [postModalOpen, setPostModalOpen] = useState(false);
    const [lightboxItem, setLightboxItem] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        subak_area_id: subak.id,
        education_point_id: '',
        visitor_name: '',
        origin: '',
        message: '',
        rating: 5,
    });

    const openLightbox = (item) => {
        setLightboxItem(item);
    };

    const submitFeedback = (e) => {
        e.preventDefault();
        post(route('public.feedbacks.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset('education_point_id', 'visitor_name', 'origin', 'message');
                setData('rating', 5);
            },
        });
    };

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${subak.latitude},${subak.longitude}`;
    const officialGalleries = subak.official_galleries || [];
    const visitorPosts = subak.visitor_posts || [];
    const feedbacks = subak.visible_feedbacks || [];

    return (
        <PublicLayout>
            <Head title={subak.name} />

            {/* Cover Hero */}
            <section className="relative overflow-hidden bg-stone-900">
                <img
                    src={subak.cover_image_url}
                    alt={subak.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-stone-900/30" />

                <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                        <Link href={route('public.map')} className="hover:underline">
                            Peta
                        </Link>{' '}
                        / {subak.regency} / {subak.district}
                    </p>
                    <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white">
                        {subak.name}
                    </h1>
                    <p className="mt-2 text-sm text-stone-200">
                        {subak.district}, Kabupaten {subak.regency} · {Number(subak.latitude).toFixed(4)}°,{' '}
                        {Number(subak.longitude).toFixed(4)}°
                    </p>

                    <div className="mt-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/95 px-3 py-1 text-xs font-bold text-amber-900 shadow-sm">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {formatRating(subak.visible_feedbacks_avg_rating)} ·{' '}
                            {subak.visible_feedbacks_count} ulasan
                        </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-stone-200">
                        {subak.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Button
                            type="button"
                            onClick={() => setPostModalOpen(true)}
                            className="h-11 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold px-5 shadow-md"
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            Sumbang Dokumentasi
                        </Button>
                        <Button
                            asChild
                            variant="secondary"
                            className="h-11 rounded-lg bg-white text-stone-900 hover:bg-stone-100 font-semibold px-5"
                        >
                            <a href="#buku-tamu">
                                <MessageSquarePlus className="mr-1.5 h-4 w-4" />
                                Beri Rating & Umpan Balik
                            </a>
                        </Button>
                        <Button
                            asChild
                            variant="secondary"
                            className="h-11 rounded-lg bg-white/95 text-stone-900 hover:bg-white font-semibold px-5"
                        >
                            <a href={googleMapsUrl} target="_blank" rel="noreferrer">
                                Rute di Google Maps
                                <ExternalLink className="ml-1.5 h-4 w-4" />
                            </a>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Section 01: Palemahan & Pawongan */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    01 / Tri Hita Karana
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                    Kenali {subak.name}
                </h2>

                <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-6 sm:p-7">
                        <h3 className="font-serif text-xl font-bold text-stone-900">Palemahan</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                            {subak.palemahan_info}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-6 sm:p-7">
                        <h3 className="font-serif text-xl font-bold text-stone-900">Pawongan</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                            {subak.pawongan_info}
                        </p>
                    </div>
                </div>
            </section>

            {/* Section 02: Peta Mini & Titik Edukasi */}
            <section className="border-y border-stone-200/80 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                                02 / Titik Edukasi
                            </p>
                            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                                Berjalan sambil belajar
                            </h2>
                            <p className="mt-1.5 text-sm text-stone-600">
                                Kenali fungsi titik-titik edukasi, jalur trekking, dan zona konservasi sebelum menjelajah.
                            </p>
                        </div>
                        <Button
                            asChild
                            className="h-10 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                        >
                            <a href={googleMapsUrl} target="_blank" rel="noreferrer">
                                Buka Rute di Google Maps
                                <ExternalLink className="ml-1.5 h-4 w-4" />
                            </a>
                        </Button>
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                        <div className="lg:col-span-6 space-y-2.5">
                            <MiniLocationMap
                                latitude={subak.latitude}
                                longitude={subak.longitude}
                                zoom={15}
                                heightClass="h-[360px]"
                                points={subak.education_points || []}
                                trekkingRoute={subak.trekking_route}
                                conservationZone={subak.conservation_zone}
                            />
                            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 px-1">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="inline-block w-4 border-t-2 border-dashed border-emerald-800" />
                                    Jalur trekking resmi
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="inline-block h-3 w-3.5 rounded-sm border border-dashed border-emerald-700 bg-emerald-500/20" />
                                    Zona konservasi
                                </span>
                            </div>
                        </div>

                        <div className="lg:col-span-6 space-y-3">
                            {(subak.education_points || []).map((pt) => {
                                const meta = EDUCATION_CATEGORIES[pt.category] || {
                                    label: pt.category,
                                    color: '#15803D',
                                };
                                const Icon = CATEGORY_ICONS[pt.category] || Landmark;
                                return (
                                    <div
                                        key={pt.id}
                                        className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 hover:bg-white hover:shadow-xs transition-all"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <span
                                                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-stone-200 shadow-2xs"
                                                    style={{ color: meta.color }}
                                                >
                                                    <Icon className="h-4 w-4" strokeWidth={2} />
                                                </span>
                                                <div>
                                                    <h3 className="text-sm font-bold text-stone-900">
                                                        {pt.name}
                                                    </h3>
                                                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                                                        {pt.description}
                                                    </p>
                                                    {pt.visitor_ethics && (
                                                        <p className="mt-1.5 text-[11px] font-medium text-emerald-800">
                                                            Etika: {pt.visitor_ethics}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            {pt.visible_feedbacks_count > 0 && (
                                                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                    {formatRating(pt.visible_feedbacks_avg_rating)} ·{' '}
                                                    {pt.visible_feedbacks_count} ulasan
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 03: Dokumentasi Kawasan (2 Tabs: Resmi vs Pengunjung) */}
            <section id="dokumentasi" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            03 / Arsip Visual
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                            Dokumentasi kawasan
                        </h2>
                        <p className="mt-1.5 text-sm text-stone-600">
                            Dokumentasi resmi pengelola dipisahkan secara jelas dari cerita dan foto yang dibagikan pengunjung.
                        </p>
                    </div>
                    <Button
                        type="button"
                        onClick={() => setPostModalOpen(true)}
                        className="h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5"
                    >
                        <Plus className="mr-1.5 h-4 w-4" />
                        Sumbang Dokumentasi
                    </Button>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-7">
                    <TabsList className="h-auto rounded-xl border border-stone-200 bg-white p-1.5 inline-flex flex-wrap gap-1">
                        <TabsTrigger
                            value="official"
                            className="rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold data-[state=active]:bg-emerald-700 data-[state=active]:text-white"
                        >
                            <ShieldCheck className="mr-1.5 h-4 w-4" />
                            Dokumentasi Resmi Pengelola ({officialGalleries.length})
                        </TabsTrigger>
                        <TabsTrigger
                            value="visitor"
                            className="rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold data-[state=active]:bg-emerald-700 data-[state=active]:text-white"
                        >
                            <Camera className="mr-1.5 h-4 w-4" />
                            Postingan Pengunjung ({visitorPosts.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="official" className="mt-6">
                        {officialGalleries.length === 0 ? (
                            <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
                                <ShieldCheck className="mx-auto h-10 w-10 text-stone-400" />
                                <p className="mt-3 text-sm font-semibold text-stone-800">
                                    Belum ada dokumentasi resmi untuk kawasan ini.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {officialGalleries.map((item) => (
                                    <GalleryCard
                                        key={item.id}
                                        item={{ ...item, subak_area: { name: subak.name } }}
                                        onClick={(selected) => openLightbox(selected)}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="visitor" className="mt-6">
                        {visitorPosts.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-200">
                                    <Camera className="h-6 w-6" />
                                </div>
                                <h3 className="mt-4 text-base font-bold text-stone-900">
                                    Belum ada dokumentasi dari pengunjung
                                </h3>
                                <p className="mt-1.5 max-w-md mx-auto text-sm text-stone-600">
                                    Jadilah yang pertama membagikan momenmu di {subak.name}! Tidak perlu login dan foto langsung tayang.
                                </p>
                                <Button
                                    type="button"
                                    onClick={() => setPostModalOpen(true)}
                                    className="mt-5 h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                                >
                                    <Plus className="mr-1.5 h-4 w-4" />
                                    Sumbang Dokumentasi
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {visitorPosts.map((item) => (
                                    <GalleryCard
                                        key={item.id}
                                        item={{ ...item, subak_area: { name: subak.name } }}
                                        onClick={(selected) => openLightbox(selected)}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </section>

            {/* Section 04: Buku Tamu & Umpan Balik */}
            <section id="buku-tamu" className="border-t border-stone-200/80 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        04 / Buku Tamu
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                        Tinggalkan pesan untuk pengelola
                    </h2>
                    <p className="mt-1.5 text-sm text-stone-600">
                        Bagikan kesan kunjungan, tanyakan tentang kawasan, atau laporkan kondisi kebersihan dan irigasi.
                    </p>

                    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                        {/* Form Buku Tamu */}
                        <form
                            onSubmit={submitFeedback}
                            className="lg:col-span-7 rounded-2xl border border-stone-200 bg-stone-50/50 p-6 space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="fb_name">Nama pengunjung</Label>
                                    <Input
                                        id="fb_name"
                                        value={data.visitor_name}
                                        onChange={(e) => setData('visitor_name', e.target.value)}
                                        placeholder="Nama yang akan ditampilkan"
                                        className="h-11 rounded-lg bg-white"
                                    />
                                    {errors.visitor_name && (
                                        <p className="text-xs text-rose-600">{errors.visitor_name}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="fb_origin">Asal daerah (opsional)</Label>
                                    <Input
                                        id="fb_origin"
                                        value={data.origin}
                                        onChange={(e) => setData('origin', e.target.value)}
                                        placeholder="Contoh: Bandung"
                                        className="h-11 rounded-lg bg-white"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="fb_point">Titik edukasi (opsional)</Label>
                                    <select
                                        id="fb_point"
                                        value={data.education_point_id}
                                        onChange={(e) => setData('education_point_id', e.target.value)}
                                        className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                                    >
                                        <option value="">Seluruh kawasan</option>
                                        {(subak.education_points || []).map((pt) => (
                                            <option key={pt.id} value={pt.id}>
                                                {pt.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label>Rating kunjungan</Label>
                                    <div className="flex items-center gap-1.5 h-11">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setData('rating', star)}
                                                aria-label={`Beri ${star} bintang`}
                                                className={cn(
                                                    'flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
                                                    star <= data.rating
                                                        ? 'border-amber-300 bg-amber-50 text-amber-500'
                                                        : 'border-stone-200 bg-white text-stone-300 hover:border-amber-200',
                                                )}
                                            >
                                                <Star
                                                    className={cn(
                                                        'h-5 w-5',
                                                        star <= data.rating && 'fill-amber-500',
                                                    )}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                    {errors.rating && (
                                        <p className="text-xs text-rose-600">{errors.rating}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="fb_message">Pesan atau laporan</Label>
                                <Textarea
                                    id="fb_message"
                                    rows={3}
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    placeholder="Tulis kesan, pertanyaan, atau laporan kondisi kebersihan & irigasi..."
                                    className="rounded-lg bg-white"
                                />
                                {errors.message && (
                                    <p className="text-xs text-rose-600">{errors.message}</p>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Mengirim...
                                        </>
                                    ) : (
                                        'Kirim Umpan Balik'
                                    )}
                                </Button>
                                <span className="text-xs text-stone-500">
                                    Nama, rating, dan pesan akan tampil di Buku Tamu.
                                </span>
                            </div>
                        </form>

                        {/* Pesan Terbaru */}
                        <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
                            <h3 className="text-base font-bold text-stone-900">Pesan terbaru</h3>

                            <div className="flex items-center gap-2 rounded-xl bg-emerald-50/80 border border-emerald-100 px-4 py-3">
                                <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                                <span className="text-lg font-bold text-stone-900">
                                    {formatRating(subak.visible_feedbacks_avg_rating)} / 5
                                </span>
                                <span className="text-xs text-stone-600">
                                    · {subak.visible_feedbacks_count} ulasan kawasan
                                </span>
                            </div>

                            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                                {feedbacks.length === 0 ? (
                                    <p className="text-sm text-stone-500 py-4 text-center">
                                        Belum ada pesan di Buku Tamu. Jadilah yang pertama berbagi kesan!
                                    </p>
                                ) : (
                                    feedbacks.map((fb) => (
                                        <div
                                            key={fb.id}
                                            className="rounded-xl border border-stone-100 bg-stone-50/70 p-4 space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                    {fb.rating} dari 5
                                                </span>
                                                {fb.education_point?.name && (
                                                    <span className="text-[11px] font-medium text-emerald-700 truncate">
                                                        {fb.education_point.name}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-stone-800 leading-relaxed">
                                                "{fb.message}"
                                            </p>
                                            <p className="text-xs text-stone-500">
                                                {fb.visitor_name}
                                                {fb.origin ? ` · ${fb.origin}` : ''} ·{' '}
                                                {formatIndonesianDate(fb.created_at)}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modals */}
            <VisitorPostModal
                open={postModalOpen}
                onOpenChange={setPostModalOpen}
                fixedSubak={subak}
                onPublished={() => {
                    setActiveTab('visitor');
                }}
            />

            <LightboxModal
                item={lightboxItem}
                onClose={() => setLightboxItem(null)}
            />
        </PublicLayout>
    );
}
