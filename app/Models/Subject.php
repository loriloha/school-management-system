<?php
// [file name]: Subject.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Subject extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'name',
        'code',
        'description',
    ];

    /**
     * Get the school that owns the subject.
     */
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }



    /**
     * Get the timetables for the subject.
     */
    public function timetables()
    {
        return $this->hasMany(Timetable::class);
    }

    // Scopes
    public function scopeBySchool($query, $schoolId)
    {
        return $query->where('school_id', $schoolId);
    }

    // Helper Methods
    public function getTeachersCountAttribute(): int
    {
        return $this->teachers()->count();
    }

    public function getClassesCountAttribute(): int
    {
        return $this->classes()->count();
    }
 

    // Relationship with classes through class_subject pivot
    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(Classes::class, 'class_subject', 'subject_id', 'class_id')
            ->withPivot('teacher_id')
            ->withTimestamps();
    }

    // Relationship with teachers through teacher_subject pivot
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'teacher_subject', 'subject_id', 'teacher_id')
            ->withPivot('proficiency_level', 'years_experience', 'school_id')
            ->withTimestamps();
    }

    // Count classes relationship with explicit column names
    public function classesCount(): BelongsToMany
    {
        return $this->belongsToMany(Classes::class, 'class_subject', 'subject_id', 'class_id');
    }

    // Count teachers relationship with explicit column names
    public function teachersCount(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'teacher_subject', 'subject_id', 'teacher_id');
    }
    

}
?>