<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class GeocodeController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $query = trim((string) $request->query('q', ''));

        if (mb_strlen($query) < 2) {
            return response()->json(['results' => []]);
        }

        $cacheKey = 'geocode:nominatim:'.md5(mb_strtolower($query));

        try {
            $results = Cache::remember($cacheKey, now()->addMinutes(10), function () use ($query) {
                $response = Http::timeout(8)
                    ->withHeaders([
                        'User-Agent' => 'BaliSubak.id/1.0 (https://balisubak.id)',
                        'Accept-Language' => 'id,en;q=0.8',
                    ])
                    ->get('https://nominatim.openstreetmap.org/search', [
                        'q' => $query,
                        'format' => 'jsonv2',
                        'countrycodes' => 'id',
                        'viewbox' => '114.43,-8.05,115.72,-8.85',
                        'bounded' => 0,
                        'addressdetails' => 1,
                        'limit' => 6,
                    ]);

                if (! $response->successful()) {
                    return [];
                }

                return collect($response->json())
                    ->map(fn ($item) => [
                        'id' => (string) ($item['place_id'] ?? uniqid()),
                        'name' => $item['name'] ?: explode(',', (string) ($item['display_name'] ?? ''))[0],
                        'display_name' => (string) ($item['display_name'] ?? ''),
                        'latitude' => round((float) ($item['lat'] ?? 0), 7),
                        'longitude' => round((float) ($item['lon'] ?? 0), 7),
                        'type' => (string) ($item['type'] ?? ''),
                    ])
                    ->filter(fn ($item) => $item['latitude'] !== 0.0 && $item['longitude'] !== 0.0)
                    ->values()
                    ->all();
            });

            return response()->json(['results' => $results]);
        } catch (Throwable) {
            return response()->json([
                'results' => [],
                'message' => 'Layanan pencarian peta sedang sibuk. Silakan coba lagi atau klik langsung pada peta.',
            ], 503);
        }
    }
}
