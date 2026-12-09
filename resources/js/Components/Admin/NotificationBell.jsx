import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Bell, CheckCircle2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { formatIndonesianDate } from '@/lib/constants';

export default function NotificationBell() {
    const { adminNotifications } = usePage().props;

    const unreviewedPosts = adminNotifications?.unreviewedPostsCount ?? 0;
    const unreviewedFeedbacks = adminNotifications?.unreviewedFeedbacksCount ?? 0;
    const total = adminNotifications?.totalUnreviewedCount ?? 0;
    const recentPosts = adminNotifications?.recentVisitorPosts ?? [];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Notifikasi pengelola"
                    className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-stone-700 shadow-sm hover:bg-stone-50 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                >
                    <Bell className="h-4 w-4 text-stone-700" strokeWidth={1.75} />
                    {total > 0 && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">
                            {total > 99 ? '99+' : total}
                        </span>
                    )}
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                className="w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border-stone-200 bg-white p-0 shadow-xl"
            >
                <div className="border-b border-stone-100 px-4 py-3.5">
                    <h3 className="text-sm font-bold text-stone-900">Notifikasi</h3>
                    <p className="mt-0.5 text-xs text-stone-500">
                        {total > 0
                            ? `${total} baru · ${unreviewedPosts} postingan dan ${unreviewedFeedbacks} umpan balik`
                            : 'Semua kiriman pengunjung sudah ditinjau'}
                    </p>
                </div>

                <div className="max-h-[340px] overflow-y-auto divide-y divide-stone-100">
                    {recentPosts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
                            <CheckCircle2 className="h-8 w-8 text-emerald-600 mb-2" strokeWidth={1.75} />
                            <p className="text-sm font-medium text-stone-800">
                                Tidak ada postingan baru
                            </p>
                            <p className="mt-1 text-xs text-stone-500">
                                Semua kontribusi foto pengunjung sudah aman ditinjau.
                            </p>
                        </div>
                    ) : (
                        recentPosts.map((post) => (
                            <div
                                key={post.id}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50/80 transition-colors"
                            >
                                <img
                                    src={post.image_url}
                                    alt={post.title}
                                    className="h-11 w-11 shrink-0 rounded-lg object-cover border border-stone-200"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-stone-900">
                                        {post.title}
                                    </p>
                                    <p className="truncate text-xs text-stone-500">
                                        {post.contributor_name}
                                        {post.subak_area?.name ? ` · ${post.subak_area.name}` : ''}
                                    </p>
                                    <p className="text-[11px] text-stone-400">
                                        {formatIndonesianDate(post.created_at)}
                                    </p>
                                </div>
                                <Link
                                    href={route('admin.postingan-pengunjung.index', { status: 'unreviewed' })}
                                    className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                                >
                                    Tinjau
                                </Link>
                            </div>
                        ))
                    )}
                </div>

                <div className="flex items-center gap-2 border-t border-stone-100 bg-stone-50/70 p-3 rounded-b-2xl">
                    <Button
                        asChild
                        size="sm"
                        className="flex-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white"
                    >
                        <Link href={route('admin.postingan-pengunjung.index')}>
                            Semua postingan
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="rounded-lg border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                    >
                        <Link href={route('admin.umpan-balik.index')}>
                            Umpan balik · {unreviewedFeedbacks}
                        </Link>
                    </Button>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
