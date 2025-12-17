<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Device;
use App\Policies\DevicePolicy;
use Illuminate\Support\Facades\Gate;
class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
public function boot(): void
{
    // Add this line to register your policy
    Gate::policy(Device::class, DevicePolicy::class);
}
}
