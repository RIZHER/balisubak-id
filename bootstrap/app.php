<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || ($request->expectsJson() && ! $request->header('X-Inertia')),
        );

        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            // Saat APP_DEBUG=true, biarkan tampilan error/stack trace detail Laravel muncul untuk debugging
            if (config('app.debug')) {
                return $response;
            }

            // Biarkan API JSON tetap mengembalikan JSON standar
            if ($request->is('api/*') || ($request->expectsJson() && ! $request->header('X-Inertia'))) {
                return $response;
            }

            $status = $response->getStatusCode();

            if ($status === 413) {
                return back()->with(
                    'error',
                    'Total ukuran foto yang diunggah melebihi batas server. Silakan kurangi jumlah foto atau perkecil ukuran file, lalu coba lagi.',
                );
            }

            if ($status === 419) {
                return back()->with(
                    'error',
                    'Sesi halaman telah berakhir. Silakan muat ulang halaman dan coba kirim kembali.',
                );
            }

            if ($status === 429) {
                return back()->with(
                    'error',
                    'Terlalu banyak percobaan pengiriman dalam waktu singkat. Mohon tunggu 1 menit lalu coba lagi.',
                );
            }

            if (in_array($status, [403, 404, 500, 503], true)) {
                return Inertia::render('Error', [
                    'status' => $status,
                ])->toResponse($request)->setStatusCode($status);
            }

            return $response;
        });
    })->create();
