import React, { useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Camera,
    Droplets,
    Footprints,
    Landmark,
    Search,
    Star,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import SubakInteractiveMap from '@/Components/Map/SubakInteractiveMap';
import { Input } from '@/Components/ui/input';
import { EDUCATION_CATEGORIES, formatRating } from '@/lib/constants';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS = {
    irigasi: Droplets,
    trekking: Footprints,
    edukasi: BookOpen,
    spot_foto: Camera,
    budaya: Landmark,
};

export default function ExploreMap({ subakAreas, educationPoints }) {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [focusTarget, setFocusTarget] = useState(null);
    const [showTrekking, setShowTrekking] = useState(true);
    const [showConservation, setShowConservation] = useState(true);

    const filteredSubaks = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return subakAreas;
        return subakAreas.filter(
            (area) =>
                area.name.toLowerCase().includes(q) ||
                area.regency.toLowerCase().includes(q) ||
                area.district.toLowerCase().includes(q),
        );
    }, [subakAreas, search]);

    const filteredPoints = useMemo(() => {
        const allowedSubakIds = new Set(filteredSubaks.map((a) => a.id));
        return educationPoints.filter((pt) => {
            if (!allowedSubakIds.has(pt.subak_area_id)) return false;
            if (activeCategory !== 'all' && pt.category !== activeCategory) return false;
            return true;
        });
    }, [educationPoints, filteredSubaks, activeCategory]);

    return (
        <PublicLayout>
            <Head title="Peta Interaktif Subak" />

            {/* Soft Emerald Intro Banner */}
            <section className="border-b border-emerald-100 bg-emerald-50/70">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Peta Eksplorasi / Bali
                    </p>
                    <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
                        Peta interaktif Subak
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base text-stone-600">
                        Temukan kawasan Subak, titik edukasi, jalur trekking resmi, dan zona konservasi melalui peta berbasis OpenStreetMap.
                    </p>
                </div>
            </section>

            {/* Map Workspace */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                    {/* Sidebar Filter & Subak List */}
                    <div className="lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-5">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kawasan Subak..."
                                className="pl-9 h-11 rounded-xl border-stone-200 bg-stone-50/70 focus:bg-white"
                            />
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-800 mb-2.5">Kategori titik</p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveCategory('all')}
                                    className={cn(
                                        'inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-semibold transition-colors border',
                                        activeCategory === 'all'
                                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50',
                                    )}
                                >
                                    Semua ({educationPoints.length})
                                </button>

                                {Object.entries(EDUCATION_CATEGORIES).map(([key, meta]) => {
                                    const Icon = CATEGORY_ICONS[key];
                                    const active = activeCategory === key;
                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() => setActiveCategory(key)}
                                            className={cn(
                                                'inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors border',
                                                active
                                                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                                                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50',
                                            )}
                                        >
                                            {Icon && (
                                                <Icon
                                                    className="h-3.5 w-3.5"
                                                    style={!active ? { color: meta.color } : undefined}
                                                />
                                            )}
                                            {meta.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="border-t border-stone-100 pt-4">
                            <p className="text-xs font-bold text-stone-800 mb-3">
                                {filteredSubaks.length} kawasan ditemukan
                            </p>
                            <div className="space-y-3">
                                {filteredSubaks.length === 0 ? (
                                    <p className="text-xs text-stone-500 py-4 text-center">
                                        Tidak ada kawasan Subak yang cocok dengan pencarian.
                                    </p>
                                ) : (
                                    filteredSubaks.map((area) => (
                                        <div
                                            key={area.id}
                                            onClick={() =>
                                                setFocusTarget({
                                                    lat: Number(area.latitude),
                                                    lng: Number(area.longitude),
                                                    zoom: 15,
                                                    ts: Date.now(),
                                                })
                                            }
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    setFocusTarget({
                                                        lat: Number(area.latitude),
                                                        lng: Number(area.longitude),
                                                        zoom: 15,
                                                        ts: Date.now(),
                                                    });
                                                }
                                            }}
                                            className="group cursor-pointer rounded-xl border border-stone-200 bg-stone-50/50 p-3 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all"
                                        >
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={area.cover_image_url}
                                                    alt={area.name}
                                                    className="h-14 w-14 shrink-0 rounded-xl object-cover border border-stone-200"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-bold text-stone-900 truncate group-hover:text-emerald-800">
                                                        {area.name}
                                                    </p>
                                                    <p className="text-xs text-stone-500">
                                                        {area.district}, {area.regency}
                                                    </p>
                                                    <div className="mt-1.5 flex items-center justify-between gap-2">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                                                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                            {formatRating(area.visible_feedbacks_avg_rating)} ·{' '}
                                                            {area.visible_feedbacks_count} ulasan
                                                        </span>
                                                        <Link
                                                            href={route('public.subak.show', area.slug)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 hover:underline"
                                                        >
                                                            Detail
                                                            <ArrowRight className="h-3 w-3" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Interactive Leaflet Map + Layer Legend */}
                    <div className="lg:col-span-8 space-y-3">
                        <SubakInteractiveMap
                            subakAreas={filteredSubaks}
                            points={filteredPoints}
                            focusTarget={focusTarget}
                            showTrekking={showTrekking}
                            showConservation={showConservation}
                        />

                        {/* Interactive Legend Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs text-stone-600">
                            <div className="flex flex-wrap items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowTrekking((v) => !v)}
                                    className={cn(
                                        'inline-flex items-center gap-2 font-medium transition-opacity',
                                        showTrekking ? 'opacity-100 text-stone-800' : 'opacity-45 line-through',
                                    )}
                                >
                                    <span className="inline-block w-5 border-t-2 border-dashed border-emerald-800" />
                                    Jalur trekking
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowConservation((v) => !v)}
                                    className={cn(
                                        'inline-flex items-center gap-2 font-medium transition-opacity',
                                        showConservation
                                            ? 'opacity-100 text-stone-800'
                                            : 'opacity-45 line-through',
                                    )}
                                >
                                    <span className="inline-block h-3 w-4 rounded-sm border border-dashed border-emerald-700 bg-emerald-500/20" />
                                    Zona konservasi
                                </button>
                            </div>
                            <span className="text-stone-400">
                                {filteredPoints.length} titik ditampilkan · Klik pin untuk detail
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
