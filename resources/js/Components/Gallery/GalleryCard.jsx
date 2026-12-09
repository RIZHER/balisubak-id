import React from 'react';
import { Camera, Images, ShieldCheck } from 'lucide-react';
import { formatIndonesianDate, GALLERY_CATEGORIES } from '@/lib/constants';

export default function GalleryCard({ item, onClick }) {
    const isOfficial = item.source_type === 'official';
    const photoCount = item.all_image_urls?.length ?? 1;
    const categoryLabel = GALLERY_CATEGORIES[item.category]?.label || item.category;

    return (
        <article
            onClick={() => onClick?.(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.(item);
                }
            }}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-200 hover:shadow-md hover:border-stone-300 flex flex-col focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {photoCount > 1 && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-stone-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs shadow-sm">
                        <Images className="h-3.5 w-3.5" />
                        {photoCount} foto
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-3">
                    {isOfficial ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-semibold text-white">
                            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
                            Resmi Pengelola
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-800">
                            <Camera className="h-3.5 w-3.5" strokeWidth={2} />
                            Kontribusi Pengunjung
                        </span>
                    )}
                </div>

                <h3 className="text-base font-bold text-stone-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                    {item.title}
                </h3>

                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    {item.subak_area?.name ? `${item.subak_area.name} · ` : ''}
                    {categoryLabel}
                </p>

                {isOfficial ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600 line-clamp-2 flex-1">
                        {item.caption}
                    </p>
                ) : (
                    <div className="mt-2.5 flex-1 flex flex-col justify-between gap-2">
                        <p className="text-sm leading-relaxed text-stone-600 line-clamp-2">
                            {item.caption}
                        </p>
                        <p className="text-xs text-stone-500 pt-1">
                            {item.contributor_name}
                            {item.contributor_origin ? ` · ${item.contributor_origin}` : ''} ·{' '}
                            {formatIndonesianDate(item.created_at)}
                        </p>
                    </div>
                )}
            </div>
        </article>
    );
}
