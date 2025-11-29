<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Teacher extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'school_id',
        'employee_id',
        'qualification',
        'specialization',
        'years_of_experience',
        'joining_date',
        'employment_type',
        'salary',
        'status',
        'notes',
    ];

    protected $casts = [
        'joining_date' => 'date',
        'salary' => 'decimal:2',
        'years_of_experience' => 'integer',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(Classes::class, 'class_teacher', 'teacher_id', 'class_id')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'teacher_subject', 'teacher_id', 'subject_id')
            ->withPivot('proficiency_level', 'years_experience')
            ->withTimestamps();
    }

    public function assignedSubjects(): HasMany
    {
        return $this->hasMany(ClassSubject::class, 'teacher_id');
    }

    // Direct relationship with timetables (using teacher_id from users table)
    public function timetables(): HasMany
    {
        return $this->hasMany(Timetable::class, 'teacher_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeBySchool($query, $schoolId)
    {
        return $query->where('school_id', $schoolId);
    }

    public function scopeBySubject($query, $subjectId)
    {
        return $query->whereHas('subjects', function ($q) use ($subjectId) {
            $q->where('subjects.id', $subjectId);
        });
    }

    // Helper Methods
    public function getFullNameAttribute(): string
    {
        return $this->user ? "{$this->user->first_name} {$this->user->last_name}" : 'N/A';
    }

    public function getFormattedSalaryAttribute(): string
    {
        return $this->salary ? '₦' . number_format($this->salary, 2) : 'Not set';
    }

    public function getSubjectNamesAttribute(): string
    {
        return $this->subjects->pluck('name')->join(', ');
    }

    public function getSubjectsCountAttribute(): int
    {
        return $this->subjects->count();
    }
    
}
