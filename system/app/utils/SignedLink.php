<?php

namespace App\utils;

/**
 * Invoice / quotation / payment PDF links that are sent to customers and suppliers
 * by email or SMS. The link carries a signature made with the application key, so it
 * opens without a login, but nobody can open another document by changing the number
 * in the address.
 */
class SignedLink
{
    /** $path is the part after /api/, for example "sale_pdf/15". */
    public static function make($path)
    {
        $path = ltrim($path, '/');

        return url('/api/' . $path . '?signature=' . self::signature($path));
    }

    public static function valid($request)
    {
        $given = (string) $request->query('signature', '');
        if ($given === '') {
            return false;
        }

        $path = preg_replace('#^.*?api/#', '', ltrim($request->path(), '/'), 1);

        return hash_equals(self::signature($path), $given);
    }

    protected static function signature($path)
    {
        return hash_hmac('sha256', $path, (string) config('app.key'));
    }
}
