<?php

namespace App\Http\Middleware;

use App\utils\SignedLink;
use Closure;
use Illuminate\Support\Facades\Auth;

/**
 * Print and PDF documents: open for a signed-in user of the system, or for anybody
 * who has the signed link that was sent to them by email / SMS. Nothing else.
 */
class SignedOrAuthenticated
{
    public function handle($request, Closure $next)
    {
        if (SignedLink::valid($request)) {
            return $next($request);
        }

        $user = Auth::guard('api')->user();
        if (!$user || !$user->statut) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // the signed-in user becomes the current user, so only their own documents are found
        Auth::shouldUse('api');

        return $next($request);
    }
}
