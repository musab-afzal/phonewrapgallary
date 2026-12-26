<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

trait BelongsToTenant
{
    protected static function bootBelongsToTenant()
    {
        static::addGlobalScope('tenant', function (Builder $builder) {
            $userId = static::tenantUserId();

            if ($userId) {
                $builder->where($builder->getModel()->getTable() . '.user_id', $userId);
            }
        });

        static::creating(function ($model) {
            $userId = static::tenantUserId();

            if ($userId && empty($model->user_id)) {
                $model->user_id = $userId;
            }
        });
    }

    protected static function tenantUserId()
    {
        $requestUser = request() ? request()->user() : null;

        return $requestUser ? $requestUser->id : auth()->id();
    }
}
