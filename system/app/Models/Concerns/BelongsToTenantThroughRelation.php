<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

trait BelongsToTenantThroughRelation
{
    protected static function bootBelongsToTenantThroughRelation()
    {
        static::addGlobalScope('tenant_relation', function (Builder $builder) {
            $userId = static::tenantUserId();
            $relation = static::$tenantRelation ?? null;

            if ($userId && $relation) {
                $builder->whereHas($relation, function ($query) use ($userId) {
                    $query->where($query->getModel()->getTable() . '.user_id', $userId);
                });
            }
        });
    }

    protected static function tenantUserId()
    {
        $requestUser = request() ? request()->user() : null;

        return $requestUser ? $requestUser->id : auth()->id();
    }
}
