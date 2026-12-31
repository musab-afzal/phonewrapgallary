<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Database\QueryException;

/**
 * List pages send the clicked column header as "SortField". Some columns are worked out
 * on the fly (due, payment status, the name of a related record) and are not real database
 * columns, so sorting by them made the query fail and the whole list answered "Server Error".
 *
 * When a list fails for that reason, it is loaded once more in its normal order.
 */
class SafeSort
{
    public function handle($request, Closure $next)
    {
        $response = $next($request);

        if ($request->isMethod('GET')
            && $request->filled('SortField')
            && $request->input('SortField') !== 'id'
            && isset($response->exception)
            && $response->exception instanceof QueryException
            && stripos($response->exception->getMessage(), 'order clause') !== false) {
            $request->merge(['SortField' => 'id']);

            return $next($request);
        }

        return $response;
    }
}
