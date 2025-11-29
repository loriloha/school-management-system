<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Classes extends Model
{
    use HasFactory;

    protected $table = 'classes';

    protected $fillable = [
        'school_id',
        'name',
        'section',
        'academic_year',
        'capacity',
        'description'
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'class_teacher', 'class_id', 'teacher_id')
            ->withPivot('role')
            ->withTimestamps()
             ->with('user');
    }

     public function timetables(): HasMany
    {
        return $this->hasMany(Timetable::class, 'class_id');
    }
    // Get homeroom teacher through pivot
    public function homeroomTeacher()
    {
        return $this->belongsToMany(Teacher::class, 'class_teacher', 'class_id', 'teacher_id')
            ->wherePivot('role', 'homeroom')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class, 'class_id');
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'class_subject', 'class_id', 'subject_id')
            ->withPivot('teacher_id')
            ->withTimestamps();
    }

    // Get the assigned teacher for each subject in this class
    public function getSubjectsWithTeachersAttribute()
    {
        return $this->subjects->map(function ($subject) {
            $teacher = null;
            if ($subject->pivot->teacher_id) {
                $teacher = User::find($subject->pivot->teacher_id);
            }

            return [
                'id' => $subject->id,
                'name' => $subject->name,
                'code' => $subject->code,
                'description' => $subject->description,
                'teacher' => $teacher ? [
                    'id' => $teacher->id,
                    'first_name' => $teacher->first_name,
                    'last_name' => $teacher->last_name,
                    'full_name' => $teacher->first_name . ' ' . $teacher->last_name,
                ] : null
            ];
        });
    }

    public function feeStructures(): HasMany
    {
        return $this->hasMany(FeeStructure::class);
    }

    public function getFullNameAttribute(): string
    {
        return $this->section ? "{$this->name} - {$this->section}" : $this->name;
    }

    // Add scope for current school
    public function scopeBySchool($query, $schoolId)
    {
        return $query->where('school_id', $schoolId);
    }

    public function subjectTeachers()
    {
        return $this->belongsToMany(Teacher::class, 'class_teacher', 'class_id', 'teacher_id')
                    ->wherePivot('role', 'subject_teacher')
                    ->withPivot('role')
                    ->withTimestamps();
    }

    public function assistantTeachers()
    {
        return $this->belongsToMany(Teacher::class, 'class_teacher', 'class_id', 'teacher_id')
                    ->wherePivot('role', 'assistant')
                    ->withPivot('role')
                    ->withTimestamps();
    }
      public function classSubjectTeachers(): BelongsToMany
    {
        return $this->belongsToMany(Teacher::class, 'class_subject', 'class_id', 'teacher_id')
            ->withPivot('subject_id')
            ->withTimestamps()
            ->with('user');
    }

    // Add this to your Classes model

}
