import React, { useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
            <Head title="Masuk Pengelola" />

            {/* Kolom Kiri: Form Login */}
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20 xl:px-28">
                <div className="w-full max-w-md mx-auto">
                    <Link href={route('public.home')} className="inline-block mb-10">
                        <BrandLogo />
                    </Link>

                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Khusus Pengelola Subak
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">
                        Masuk ke panel admin
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600">
                        Gunakan akun yang sudah terdaftar untuk mengelola kawasan dan meninjau kiriman pengunjung.
                    </p>

                    {status && (
                        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-stone-800">
                                Email
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                autoComplete="username"
                                autoFocus
                                placeholder="admin@balisubak.id"
                                className="h-11 rounded-lg bg-stone-50 border-stone-200 focus:bg-white"
                                onChange={(e) => setData('email', e.target.value)}
                            />
                            {errors.email && (
                                <p className="text-xs text-rose-600">{errors.email}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-stone-800">
                                Kata sandi
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi"
                                className="h-11 rounded-lg bg-stone-50 border-stone-200 focus:bg-white"
                                onChange={(e) => setData('password', e.target.value)}
                            />
                            {errors.password && (
                                <p className="text-xs text-rose-600">{errors.password}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2.5 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
                            />
                            <span className="text-sm text-stone-600">Ingat saya</span>
                        </label>

                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Memproses...
                                </>
                            ) : (
                                'Masuk'
                            )}
                        </Button>
                    </form>

                    <div className="mt-8">
                        <Link
                            href={route('public.home')}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke BaliSubak.id
                        </Link>
                    </div>
                </div>
            </div>

            {/* Kolom Kanan: Visual Lanskap Subak */}
            <div className="relative hidden lg:flex flex-col justify-end p-14 overflow-hidden bg-stone-900">
                <img
                    src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80"
                    alt="Terasering Subak Jatiluwih Bali"
                    className="absolute inset-0 h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/35 to-stone-900/20" />
                <div className="relative z-10 max-w-lg">
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                        Jatiluwih / Tabanan
                    </p>
                    <h2 className="mt-2 font-serif text-4xl font-bold leading-tight text-white">
                        Menjaga Subak bersama masyarakat
                    </h2>
                    <p className="mt-3 text-base text-stone-200">
                        Ruang kerja pekaseh dan pengelola lokal untuk merawat informasi spasial, dokumentasi resmi, serta kontribusi wisatawan.
                    </p>
                </div>
            </div>
        </div>
    );
}
