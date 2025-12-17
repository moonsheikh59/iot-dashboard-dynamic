<?php

namespace App\Policies;

use App\Models\Device;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization; // Make sure this is imported

class DevicePolicy
{
    use HandlesAuthorization; // Make sure this is used

    /**
     * Determine whether the user can view the model.
     * (Used by your AlertController's 'index' method)
     */
    public function view(User $user, Device $device): bool
    {
        // Check if the user's ID matches the user_id on the device
        return $user->id === $device->user_id;
    }

    /**
     * Determine whether the user can update the model.
     * (Used by your AlertController's 'store' and 'destroy' methods)
     */
    public function update(User $user, Device $device): bool
    {
        // Check if the user's ID matches the user_id on the device
        return $user->id === $device->user_id;
    }
}