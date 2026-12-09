import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Button } from '@/Components/ui/button';

const PALEMAHAN_GUIDES = [
    {
        allowed: true,
        title: 'Tetap di jalur yang ditandai',
        description:
            'Ikuti jalur trekking resmi atau pematang yang telah disediakan pengelola dan bawa pulang seluruh sampahmu.',
    },
    {
        allowed: false,
        title: 'Jangan menginjak petak padi',
        description:
            'Hindari masuk ke area tanaman padi demi berfoto dan jangan mengubah susunan batu atau aliran saluran irigasi (temuku).',
    },
    {
        allowed: true,
        title: 'Jaga kebersihan saluran air',
        description:
            'Gunakan botol minum isi ulang dan laporkan kepada pengelola melalui Buku Tamu jika menemukan sampah di telabah.',
    },
    {
        allowed: false,
        title: 'Jangan memetik tanaman atau mengganggu satwa',
        description:
            'Biarkan bulir padi, bunga pematang, capung, serta burung sawah hidup alami sebagai bagian ekosistem Subak.',
    },
];

const PAWONGAN_GUIDES = [
    {
        allowed: true,
        title: 'Minta izin sebelum memotret',
        description:
            'Sapa petani dengan ramah, minta izin sebelum mengambil foto wajah atau aktivitas mereka, dan hargai ruang kerja warga.',
    },
    {
        allowed: false,
        title: 'Jangan terbangkan drone di area sakral',
        description:
            'Hormati batas akses Pura Subak / Bedugul, upacara adat yang sedang berlangsung, serta ikuti petunjuk pengelola setempat.',
    },
    {
        allowed: true,
        title: 'Beri jalan kepada petani',
        description:
            'Saat berpapasan di pematang sempit, dahulukan petani yang membawa hasil panen atau peralatan pertanian.',
    },
    {
        allowed: false,
        title: 'Jangan mempublikasikan konten tidak pantas',
        description:
            'Saat menyumbang dokumentasi di BaliSubak.id, unggah foto yang sopan, edukatif, dan tidak mencantumkan data pribadi orang lain tanpa izin.',
    },
];

function EthicsCard({ item }) {
    return (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs hover:shadow-sm transition-shadow">
            {item.allowed ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Boleh
                </span>
            ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Tidak boleh
                </span>
            )}
            <h3 className="mt-4 text-lg font-bold text-stone-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.description}</p>
        </div>
    );
}

export default function EthicsGuide() {
    return (
        <PublicLayout>
            <Head title="Etika Kunjungan Subak" />

            {/* Header */}
            <section className="border-b border-emerald-100 bg-emerald-50/70">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Panduan Lapangan / Tri Hita Karana
                    </p>
                    <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
                        Etika kunjungan
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base text-stone-600">
                        Sawah adalah ruang kerja sekaligus warisan budaya masyarakat Bali. Kenali cara menghormatinya sebelum berkunjung.
                    </p>
                </div>
            </section>

            {/* Palemahan */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Harmoni dengan Alam
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl font-bold text-stone-900">
                        Palemahan
                    </h2>
                    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {PALEMAHAN_GUIDES.map((item) => (
                            <EthicsCard key={item.title} item={item} />
                        ))}
                    </div>
                </div>

                {/* Pawongan */}
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                        Harmoni Antarmanusia
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl font-bold text-stone-900">
                        Pawongan
                    </h2>
                    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {PAWONGAN_GUIDES.map((item) => (
                            <EthicsCard key={item.title} item={item} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="bg-emerald-50/80 border-t border-emerald-100">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                        Sudah siap berkunjung?
                    </h2>
                    <p className="mt-1.5 text-sm text-stone-600">
                        Buka peta interaktif untuk melihat jalur trekking resmi dan titik edukasi terdekat.
                    </p>
                    <Button
                        asChild
                        className="mt-5 h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6"
                    >
                        <Link href={route('public.map')}>
                            Buka Peta Subak
                            <ArrowUpRight className="ml-1.5 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </PublicLayout>
    );
}
