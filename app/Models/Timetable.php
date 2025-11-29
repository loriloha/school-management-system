<?php
// [file name]: app/Models/Timetable.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Timetable extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_id',
        'subject_id', 
        'teacher_id',
        'period_id',
        'day',
        'room',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Get the class that owns the timetable entry.
     */
    public function class()
    {
        return $this->belongsTo(Classes::class, 'class_id');
    }

    /**
     * Get the subject that owns the timetable entry.
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Get the teacher that owns the timetable entry.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    /**
     * Get the period that owns the timetable entry.
     */
    public function period()
    {
        return $this->belongsTo(Period::class);
    }

    /**
     * Check if a teacher is available at a given period and day.
     */
    public static function isTeacherAvailable($teacherId, $day, $periodId, $excludeTimetableId = null)
    {
        $query = static::where('teacher_id', $teacherId)
            ->where('day', $day)
            ->where('period_id', $periodId)
            ->where('is_active', true);

        if ($excludeTimetableId) {
            $query->where('id', '!=', $excludeTimetableId);
        }

        return $query->count() === 0;
    }

    /**
     * Check if a class is available at a given period and day.
     */
    public static function isClassAvailable($classId, $day, $periodId, $excludeTimetableId = null)
    {
        $query = static::where('class_id', $classId)
            ->where('day', $day)
            ->where('period_id', $periodId)
            ->where('is_active', true);

        if ($excludeTimetableId) {
            $query->where('id', '!=', $excludeTimetableId);
        }

        return $query->count() === 0;
    }

    /**
     * Get timetable entries by class and day.
     */
    public static function getByClassAndDay($classId, $day)
    {
        return static::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $classId)
            ->where('day', $day)
            ->where('is_active', true)
            ->orderBy('period_id')
            ->get();
    }

    /**
     * Get the formatted time range for the timetable entry.
     */
    public function getTimeRangeAttribute(): string
    {
        return $this->period->start_time->format('H:i') . ' - ' . $this->period->end_time->format('H:i');
    }

    /**
     * Get the period number for display.
     */
    public function getPeriodNumberAttribute(): int
    {
        return $this->period->period_number;
    }

    /**
     * Scope a query to only include active timetable entries.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}