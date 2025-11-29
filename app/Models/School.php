<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use HasFactory;


    protected $fillable = [
        'name',
        'code',
        'address',
        'phone',
        'email',
        'establishment_date',
        'type',
        'level',
        'max_students',
        'logo_path',
        'website',
        'description',
        'is_active',
        'academic_settings',
        'fee_settings',

    ];

    protected $casts = [
        'establishment_date' => 'date',
        'is_active' => 'boolean',
        'max_students' => 'integer',
        'academic_settings' => 'array',
        'fee_settings' => 'array',
    ];

    // Relationships
    public function users(): HasMany
    {
        return $this->hasMany(User::class,);
    }

    public function admins(): HasMany
    {
        return $this->hasMany(User::class,)
            ->where('role', 'school_admin');
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class,);
    }

    // ADD THIS: Teachers relationship
    public function teachers(): HasMany
    {
        return $this->hasMany(Teacher::class,);
    }

    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class);
    }

    public function classes(): HasMany
    {
        return $this->hasMany(Classes::class,);
    }

    public function feeStructures(): HasMany
    {
        return $this->hasMany(FeeStructure::class,);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope a query to filter by school type.
     */
    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

     /**
     * Scope a query to search schools.
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('code', 'like', "%{$search}%")
              ->orWhere('email', 'like', "%{$search}%");
        });
    }

    // Helper Methods
    public function getPrimaryAdminAttribute()
    {
        return $this->admins()->first();
    }
}
