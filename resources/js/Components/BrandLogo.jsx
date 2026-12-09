import React from 'react';
import { cn } from '@/lib/utils';

export default function BrandLogo({ className = '', inverted = false }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
            <span
                className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-xl shadow-sm',
                    inverted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-700 text-white',
                )}
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M4 17c3.5-2.5 7.5-3.5 16-3.5" />
                    <path d="M5 12.5c3.5-2 7-3 14-3" />
                    <path d="M7 8c2.8-1.3 5.5-2 10.5-2" />
                    <path d="M4 20h16" />
                </svg>
            </span>
            <span
                className={cn(
                    'text-lg font-bold tracking-tight',
                    inverted ? 'text-white' : 'text-stone-900',
                )}
            >
                BaliSubak<span className={inverted ? 'text-emerald-300' : 'text-emerald-700'}>.id</span>
            </span>
        </span>
    );
}
