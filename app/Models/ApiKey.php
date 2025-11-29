<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ApiKey extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'key',
        'secret',
        'is_active',
        'last_used_at'
    ];

    protected $hidden = [
        'secret',
    ];

    public static function generateKeyPair()
    {
        return [
            'key' => Str::random(64), // 64 characters
            'secret' => Str::random(64), // 64 characters
        ];
    }

    public function isValid()
    {
        return $this->is_active;
    }

    public function markAsUsed()
    {
        $this->update(['last_used_at' => now()]);
    }
}