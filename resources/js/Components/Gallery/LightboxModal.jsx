import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Camera,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Maximize2,
    ShieldCheck,
    X,
} from 'lucide-react';
import { formatIndonesianDate, GALLERY_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

/**
 * LightboxModal (Sesuai Figma 06 · Galeri — Lightbox & 36 · Mobile — Galeri, lightbox)
 * - Frame foto utama memiliki ukuran/rasio pasti dengan `object-cover` agar card tidak
 *   pernah berubah bentuk saat berpindah foto landscape/portrait.
 * - Klik foto (atau tombol "Lihat penuh") membuka popup Fullscreen (`object-contain`) untuk
 *   melihat foto secara utuh tanpa terpotong.
 * - Mobile: header "Tutup" sticky di atas dan konten di bawah bisa di-scroll mulus agar
 *   informasi tidak pernah terpotong.
 * - Desktop: tinggi card tetap, panel info kanan memiliki scroll mandiri jika teks panjang.
 */
export default function LightboxModal({ item, onClose }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [fullscreenOpen, setFullscreenOpen] = useState(false);
    const thumbRefs = useRef([]);

    const photos = useMemo(() => {
        if (!item) return [];
        if (Array.isArray(item.all_image_urls) && item.all_image_urls.length > 0) {
            return item.all_image_urls;
        }
        return item.image_url ? [item.image_url] : [];
    }, [item]);

    useEffect(() => {
        setActiveIndex(0);
        setFullscreenOpen(false);
    }, [item?.id]);

    useEffect(() => {
        const el = thumbRefs.current[activeIndex];
        if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        }
    }, [activeIndex]);

    const hasMultiple = photos.length > 1;

    const goTo = (nextIdx) => {
        if (photos.length <= 1) return;
        setActiveIndex((nextIdx + photos.length) % photos.length);
    };

    useEffect(() => {
        if (!item) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') {
                if (fullscreenOpen) {
                    setFullscreenOpen(false);
                } else {
                    onClose?.();
                }
            }
            if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
            if (e.key === 'ArrowRight') goTo(activeIndex + 1);
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKey);
        };
    }, [item, activeIndex, photos.length, fullscreenOpen]);

    if (!item) return null;

    const currentUrl = photos[activeIndex] || item.image_url;
    const isOfficial = item.source_type === 'official';
    const categoryLabel = GALLERY_CATEGORIES[item.category]?.label || item.category;

    return (
        <>
            {/* Lightbox Card Overlay */}
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291D]/95 p-3 sm:p-6 backdrop-blur-sm"
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose?.();
                }}
            >
                <div className="relative flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl max-h-[90dvh] lg:grid lg:grid-cols-12 lg:grid-rows-1 lg:h-[640px] lg:max-h-[90vh]">
                    {/* Mobile Sticky Top Close Bar */}
                    <div className="flex shrink-0 items-center justify-between border-b border-stone-100 bg-white px-4 py-3 lg:hidden">
                        <span className="text-xs font-semibold text-stone-500">
                            Detail dokumentasi
                        </span>
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                            <X className="h-3.5 w-3.5" />
                            Tutup
                        </button>
                    </div>

                    {/* Scrollable wrapper on Mobile; transparent grid participant on Desktop */}
                    <div className="flex-1 overflow-y-auto lg:overflow-visible lg:contents">
                        {/* Left / Top: Fixed-Frame Image Stage + Dark Forest Thumbnail Strip */}
                        <div className="lg:col-span-8 flex flex-col bg-[#16291E] min-w-0 lg:h-full lg:min-h-0 lg:overflow-hidden">
                            {/* Fixed Frame Stage (absolute inset-0 img agar rasio portrait tidak mendorong strip pratinjau keluar) */}
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => setFullscreenOpen(true)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setFullscreenOpen(true);
                                    }
                                }}
                                aria-label="Perbesar foto secara penuh"
                                className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-0 overflow-hidden bg-[#0F1F16] cursor-zoom-in"
                            >
                                <img
                                    src={currentUrl}
                                    alt={`${item.title} — foto ${activeIndex + 1}`}
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                />

                                <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-stone-950/70 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs shadow-sm transition-colors group-hover:bg-stone-950/90">
                                    <Maximize2 className="h-3.5 w-3.5" />
                                    Lihat penuh
                                </span>
                            </div>

                            {/* Thumbnail Preview Strip:
                                - Sedikit foto: terpusat di tengah & dihimpit tombol < >
                                - Banyak foto: memaksimalkan ruang penuh & bisa digeser */}
                            {photos.length > 0 && (
                                <div className="shrink-0 border-t border-white/10 bg-[#16291E] px-4 py-3.5 sm:px-5">
                                    <div className="flex items-center justify-between text-xs text-emerald-100/80 mb-2.5">
                                        <span className="font-semibold text-white">Pratinjau foto</span>
                                        <span className="font-medium text-emerald-100/75">
                                            {activeIndex + 1} dari {photos.length} foto
                                        </span>
                                    </div>

                                    <div className="flex w-full items-center justify-center">
                                        <div className="inline-flex max-w-full items-center gap-2.5">
                                            <button
                                                type="button"
                                                disabled={!hasMultiple}
                                                onClick={() => goTo(activeIndex - 1)}
                                                aria-label="Foto sebelumnya"
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </button>

                                            <div className="flex min-w-0 items-center gap-2.5 overflow-x-auto py-0.5">
                                                {photos.map((url, idx) => {
                                                    const active = idx === activeIndex;
                                                    return (
                                                        <button
                                                            key={`${item.id}-thumb-${idx}`}
                                                            ref={(el) => {
                                                                thumbRefs.current[idx] = el;
                                                            }}
                                                            type="button"
                                                            onClick={() => setActiveIndex(idx)}
                                                            className={cn(
                                                                'relative h-14 w-20 sm:h-16 sm:w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                                                                active
                                                                    ? 'border-emerald-400 ring-2 ring-emerald-400/40 opacity-100'
                                                                    : 'border-transparent opacity-60 hover:opacity-90',
                                                            )}
                                                        >
                                                            <img
                                                                src={url}
                                                                alt={`Pratinjau ${idx + 1}`}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button
                                                type="button"
                                                disabled={!hasMultiple}
                                                onClick={() => goTo(activeIndex + 1)}
                                                aria-label="Foto berikutnya"
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right / Bottom: White Detail Panel (always readable, independently scrollable on Desktop) */}
                        <div className="lg:col-span-4 flex flex-col bg-white p-5 sm:p-7 lg:h-full lg:overflow-y-auto">
                            <div className="hidden lg:flex justify-end mb-4 shrink-0">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Tutup
                                </button>
                            </div>

                            <div>
                                {isOfficial ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Resmi Pengelola
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                        <Camera className="h-3.5 w-3.5" />
                                        Kontribusi Pengunjung
                                    </span>
                                )}
                            </div>

                            <h2 className="mt-4 font-serif text-2xl sm:text-3xl font-bold leading-snug text-stone-900">
                                {item.title}
                            </h2>

                            <p className="mt-2 text-sm font-semibold text-emerald-700">
                                {categoryLabel}
                                {item.subak_area?.name ? ` · ${item.subak_area.name}` : ''}
                            </p>

                            {item.education_point?.name && (
                                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-stone-500">
                                    <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                                    Titik Edukasi: {item.education_point.name}
                                </p>
                            )}

                            <p className="mt-4 text-sm leading-relaxed text-stone-600 whitespace-pre-line">
                                {item.caption}
                            </p>

                            <div className="mt-6 border-t border-stone-100 pt-4 text-xs text-stone-500 space-y-1">
                                <p className="font-medium text-stone-700">
                                    {isOfficial ? 'Dokumentasi Pengelola' : item.contributor_name}
                                    {item.contributor_origin ? ` · ${item.contributor_origin}` : ''}
                                </p>
                                <p>{formatIndonesianDate(item.captured_at || item.created_at)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Full-Screen Uncropped Photo Popup (object-contain) */}
            {fullscreenOpen && (
                <div
                    className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setFullscreenOpen(false);
                    }}
                >
                    <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3.5 sm:px-6 text-white">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                                {item.title}
                            </p>
                            <p className="text-xs text-stone-300">
                                {activeIndex + 1} dari {photos.length} foto · Tampilan penuh
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFullscreenOpen(false)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                        >
                            <X className="h-4 w-4" />
                            Tutup
                        </button>
                    </div>

                    <div
                        className="relative flex flex-1 items-center justify-center px-3 pb-6 sm:px-14 overflow-hidden"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setFullscreenOpen(false);
                        }}
                    >
                        {hasMultiple && (
                            <button
                                type="button"
                                onClick={() => goTo(activeIndex - 1)}
                                aria-label="Foto sebelumnya"
                                className="absolute left-3 sm:left-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/85 transition-colors"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                        )}

                        <img
                            src={currentUrl}
                            alt={`${item.title} — tampilan penuh ${activeIndex + 1}`}
                            className="max-h-[82dvh] max-w-full rounded-lg object-contain shadow-2xl select-none"
                        />

                        {hasMultiple && (
                            <button
                                type="button"
                                onClick={() => goTo(activeIndex + 1)}
                                aria-label="Foto berikutnya"
                                className="absolute right-3 sm:right-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/85 transition-colors"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
