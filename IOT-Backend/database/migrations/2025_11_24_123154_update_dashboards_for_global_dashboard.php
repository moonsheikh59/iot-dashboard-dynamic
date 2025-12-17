<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dashboards', function (Blueprint $table) {
            // 1) Make device_id nullable so we can have user-level dashboards
            $table->unsignedBigInteger('device_id')->nullable()->change();

            // 2) Add dashboard_type (if not already added)
            if (!Schema::hasColumn('dashboards', 'dashboard_type')) {
                $table
                    ->enum('dashboard_type', ['user', 'device'])
                    ->default('device')
                    ->after('device_id');
            }

            // ⚠️ IMPORTANT:
            // We are NOT touching the existing unique index
            // `dashboards_user_id_device_id_unique`
            //
            // It still enforces: a user can't have two dashboards
            // with the same (user_id, device_id).
            // For user dashboards (device_id = NULL), MySQL allows multiple
            // NULLs, but we'll control that in the application layer.
        });
    }

    public function down(): void
    {
        Schema::table('dashboards', function (Blueprint $table) {
            // Remove dashboard_type if it exists
            if (Schema::hasColumn('dashboards', 'dashboard_type')) {
                $table->dropColumn('dashboard_type');
            }

            // Revert device_id to NOT NULL
            $table->unsignedBigInteger('device_id')->nullable(false)->change();
        });
    }
};
