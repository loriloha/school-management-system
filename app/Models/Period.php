<?php
// [file name]: app/Models/Period.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Period extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'class_id',
        'school_id',
        'period_number',
        'start_time',
        'end_time',
        'name',
        'type',
        'is_active',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'is_active' => 'boolean',
        'period_number' => 'integer',
         'class_id' => 'integer',
    ];

    /**
     * Get the school that owns the period.
     */
    public function school()
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Get the timetable entries for the period.
     */
    public function timetableEntries(): HasMany
    {
        return $this->hasMany(Timetable::class);
    }

    /**
     * Scope a query to only include active periods.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope a query to only include class periods.
     */
    public function scopeClassPeriods($query)
    {
        return $query->where('type', 'class');
    }

    /**
     * Scope a query to only include non-class periods (breaks, lunch, etc.).
     */
    public function scopeNonClassPeriods($query)
    {
        return $query->where('type', '!=', 'class');
    }

    /**
     * Scope a query to order by period number.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('period_number');
    }

    /**
     * Get the formatted time range for the period.
     */
    public function getTimeRangeAttribute(): string
    {
        return $this->start_time->format('H:i') . ' - ' . $this->end_time->format('H:i');
    }

    /**
     * Get the display name with time range.
     */
    public function getDisplayNameAttribute(): string
    {
        return $this->name . ' (' . $this->time_range . ')';
    }

    /**
     * Check if the period overlaps with another period.
     */
    public function overlapsWith(Period $otherPeriod): bool
    {
        if ($this->id === $otherPeriod->id) {
            return false;
        }

        return $this->start_time < $otherPeriod->end_time && 
               $this->end_time > $otherPeriod->start_time;
    }

    /**
     * Get the duration of the period in minutes.
     */
    public function getDurationInMinutesAttribute(): int
    {
        return $this->start_time->diffInMinutes($this->end_time);
    }

    /**
     * Check if this period can be deleted (no timetable entries).
     */
    public function canBeDeleted(): bool
    {
        return $this->timetableEntries()->count() === 0;
    }

    /**
     * Deactivate the period (soft delete alternative).
     */
    public function deactivate(): bool
    {
        return $this->update(['is_active' => false]);
    }

    /**
     * Activate the period.
     */
    public function activate(): bool
    {
        return $this->update(['is_active' => true]);
    }

    /**
     * Get the next available period number for a school.
     */
    public static function getNextPeriodNumber(int $schoolId): int
    {
        $lastPeriod = static::where('school_id', $schoolId)
            ->orderBy('period_number', 'desc')
            ->first();

        return $lastPeriod ? $lastPeriod->period_number + 1 : 1;
    }

    /**
     * Validate time consistency for a set of periods.
     */
    public static function validatePeriodsConsistency(array $periods): array
    {
        $errors = [];
        $sortedPeriods = collect($periods)->sortBy('period_number')->values();

        foreach ($sortedPeriods as $index => $period) {
            // Check if start time is before end time
            if (strtotime($period['start_time']) >= strtotime($period['end_time'])) {
                $errors[] = "Period {$period['period_number']}: Start time must be before end time.";
            }

            // Check for gaps or overlaps with next period
            if ($index < count($sortedPeriods) - 1) {
                $nextPeriod = $sortedPeriods[$index + 1];
                
                if (strtotime($period['end_time']) !== strtotime($nextPeriod['start_time'])) {
                    $errors[] = "Gap/Overlap between Period {$period['period_number']} and Period {$nextPeriod['period_number']}.";
                }
            }
        }

        return $errors;
    }

    /**
     * Create default periods for a school.
     */
    public static function createDefaultPeriods(int $schoolId): void
    {
        $defaultPeriods = [
            ['period_number' => 1, 'start_time' => '08:00', 'end_time' => '08:45', 'name' => 'Period 1', 'type' => 'class'],
            ['period_number' => 2, 'start_time' => '08:45', 'end_time' => '09:30', 'name' => 'Period 2', 'type' => 'class'],
            ['period_number' => 3, 'start_time' => '09:30', 'end_time' => '10:15', 'name' => 'Period 3', 'type' => 'class'],
            ['period_number' => 4, 'start_time' => '10:15', 'end_time' => '10:30', 'name' => 'Morning Break', 'type' => 'break'],
            ['period_number' => 5, 'start_time' => '10:30', 'end_time' => '11:15', 'name' => 'Period 4', 'type' => 'class'],
            ['period_number' => 6, 'start_time' => '11:15', 'end_time' => '12:00', 'name' => 'Period 5', 'type' => 'class'],
            ['period_number' => 7, 'start_time' => '12:00', 'end_time' => '13:00', 'name' => 'Lunch', 'type' => 'lunch'],
            ['period_number' => 8, 'start_time' => '13:00', 'end_time' => '13:45', 'name' => 'Period 6', 'type' => 'class'],
            ['period_number' => 9, 'start_time' => '13:45', 'end_time' => '14:30', 'name' => 'Period 7', 'type' => 'class'],
        ];

        foreach ($defaultPeriods as $periodData) {
            static::create(array_merge($periodData, ['school_id' => $schoolId]));
        }
    }
    /**
     * Safely update a period, handling timetable dependencies
     */
    public function safeUpdate(array $attributes): bool|Period
    {
        // If changing times and has timetable entries, create new period instead
        if (($attributes['start_time'] !== $this->start_time->format('H:i') || 
             $attributes['end_time'] !== $this->end_time->format('H:i')) && 
            $this->timetableEntries()->exists()) {
            
            // Create new period with updated times
            $newPeriod = static::create([
                'school_id' => $this->school_id,
                'class_id' => $this->class_id,
                'period_number' => $attributes['period_number'],
                'start_time' => $attributes['start_time'],
                'end_time' => $attributes['end_time'],
                'name' => $attributes['name'],
                'type' => $attributes['type'],
                'is_active' => true,
            ]);
            
            // Update timetable entries to use new period
            $this->timetableEntries()->update(['period_id' => $newPeriod->id]);
            
            // Deactivate old period
            $this->update(['is_active' => false]);
            
            return $newPeriod;
        }
        
        // Simple update if no timetable dependencies or only name/type changes
        return $this->update($attributes);
    }
}