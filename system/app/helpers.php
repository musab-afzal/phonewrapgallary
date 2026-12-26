<?php

if (! function_exists('feature_enabled')) {
    function feature_enabled(string $feature): bool
    {
        return (bool) config("features.{$feature}", false);
    }
}

if (! function_exists('feature_flags')) {
    function feature_flags(): array
    {
        $normalize = function ($features) use (&$normalize) {
            if (is_array($features)) {
                return array_map($normalize, $features);
            }

            return (bool) $features;
        };

        return $normalize(config('features', []));
    }
}
