<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\ApiKey;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $apiKey = $request->header('X-API-Key');
        $apiSecret = $request->header('X-API-Secret');

        if (!$apiKey || !$apiSecret) {
            return response()->json([
                'success' => false,
                'message' => 'API key and secret are required'
            ], 401);
        }

        $key = ApiKey::where('key', $apiKey)
                    ->where('is_active', true)
                    ->first();

        if (!$key || !hash_equals($key->secret, $apiSecret)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid API credentials'
            ], 401);
        }

        $key->markAsUsed();
        $request->attributes->set('api_key', $key);

        return $next($request);
    }
}