<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Widget extends Model {
    protected $fillable = ['dashboard_id', 'device_sensor_id', 'widget_type', 'layout_w', 'layout_h', 'config'];
    protected $casts = ['config' => 'array'];
}