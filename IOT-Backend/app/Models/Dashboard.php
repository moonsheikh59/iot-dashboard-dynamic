<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Dashboard extends Model
{
    protected $fillable = [
        'user_id',
        'device_id',
        'dashboard_type',
        'name',
    ];

    public function widgets()
    {
        return $this->hasMany(Widget::class);
    }
}

