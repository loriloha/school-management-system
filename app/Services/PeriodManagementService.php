<?php

namespace App\Services;

use App\Models\Period;
use App\Models\Timetable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PeriodManagementService
{
    /**
     * Create or update periods for a school/class combination
     */
    // In PeriodManagementService.php - replace the period creation loop
public function createOrUpdatePeriods(array $periodsData, int $schoolId, ?int $classId = null): array
{
    try {
        DB::beginTransaction();

        // Validate periods data
        $validationErrors = $this->validatePeriodsData($periodsData);
        if (!empty($validationErrors)) {
            throw new \Exception('Period validation failed: ' . implode(', ', $validationErrors));
        }

        // DEBUG: Log what we're about to create
        \Log::info('Creating periods with class_id:', [
            'school_id' => $schoolId,
            'class_id' => $classId,
            'class_id_type' => gettype($classId),
            'periods_count' => count($periodsData)
        ]);

        // First, deactivate ALL existing periods for this school/class
        $deactivateQuery = Period::where('school_id', $schoolId);
        
        if ($classId === null) {
            $deactivateQuery->whereNull('class_id');
            \Log::info('Deactivating school-wide periods');
        } else {
            $deactivateQuery->where('class_id', $classId);
            \Log::info('Deactivating class-specific periods for class_id: ' . $classId);
        }
        
        $deactivatedCount = $deactivateQuery->update(['is_active' => false]);
        \Log::info('Deactivated ' . $deactivatedCount . ' periods');

        // DELETE the existing periods instead of just deactivating
        $deleteQuery = Period::where('school_id', $schoolId);
        
        if ($classId === null) {
            $deleteQuery->whereNull('class_id');
        } else {
            $deleteQuery->where('class_id', $classId);
        }
        
        $deletedCount = $deleteQuery->delete();
        \Log::info('Deleted ' . $deletedCount . ' existing periods');

        // Create new periods using direct create() instead of updateOrCreate
        foreach ($periodsData as $periodData) {
            $periodData = [
                'school_id' => $schoolId,
                'class_id' => $classId, // Explicitly set class_id
                'period_number' => $periodData['period_number'],
                'start_time' => $periodData['start_time'],
                'end_time' => $periodData['end_time'],
                'name' => $periodData['name'],
                'type' => $periodData['type'],
                'is_active' => true,
            ];

            \Log::info('Creating period with data:', $periodData);

            $period = Period::create($periodData);
            
            // DEBUG: Log each created period with actual values
            \Log::info('Created period:', [
                'id' => $period->id,
                'school_id' => $period->school_id,
                'class_id' => $period->class_id,
                'class_id_actual' => $period->class_id,
                'period_number' => $period->period_number,
                'expected_class_id' => $classId
            ]);
        }

        DB::commit();

        return [
            'success' => true,
            'message' => 'Periods updated successfully.',
        ];

    } catch (\Exception $e) {
        DB::rollBack();
        Log::error('Period creation/update failed:', [
            'error' => $e->getMessage(),
            'school_id' => $schoolId,
            'class_id' => $classId,
            'periods_count' => count($periodsData)
        ]);

        return [
            'success' => false,
            'message' => 'Failed to update periods: ' . $e->getMessage()
        ];
    }
}

    /**
     * Copy periods from one class to another
     */
    public function copyPeriodsToClass(int $schoolId, int $fromClassId, int $toClassId): array
    {
        try {
            DB::beginTransaction();

            // Get source periods - look for class-specific periods first
            $sourcePeriods = Period::where('school_id', $schoolId)
                ->where('class_id', $fromClassId)
                ->where('is_active', true)
                ->orderBy('period_number')
                ->get();

            // If no class-specific periods, use school-wide periods
            if ($sourcePeriods->isEmpty()) {
                $sourcePeriods = Period::where('school_id', $schoolId)
                    ->whereNull('class_id')
                    ->where('is_active', true)
                    ->orderBy('period_number')
                    ->get();
            }

            if ($sourcePeriods->isEmpty()) {
                throw new \Exception('No periods found for the source class.');
            }

            // Check if target class already has periods
            $existingPeriods = Period::where('school_id', $schoolId)
                ->where('class_id', $toClassId)
                ->where('is_active', true)
                ->count();

            if ($existingPeriods > 0) {
                throw new \Exception('Target class already has periods. Please delete them first.');
            }

            // Create new periods for target class
            foreach ($sourcePeriods as $sourcePeriod) {
                Period::create([
                    'school_id' => $schoolId,
                    'class_id' => $toClassId, // Set to target class ID
                    'period_number' => $sourcePeriod->period_number,
                    'start_time' => $sourcePeriod->start_time,
                    'end_time' => $sourcePeriod->end_time,
                    'name' => $sourcePeriod->name,
                    'type' => $sourcePeriod->type,
                    'is_active' => true,
                ]);
            }

            DB::commit();

            return [
                'success' => true,
                'message' => 'Periods copied successfully.',
                'periods_copied' => $sourcePeriods->count()
            ];

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Period copy failed:', [
                'error' => $e->getMessage(),
                'school_id' => $schoolId,
                'from_class_id' => $fromClassId,
                'to_class_id' => $toClassId
            ]);

            return [
                'success' => false,
                'message' => 'Failed to copy periods: ' . $e->getMessage()
            ];
        }
    }

    /**
     * Validate periods data for consistency
     */
    private function validatePeriodsData(array $periodsData): array
    {
        $errors = [];
        $sortedPeriods = collect($periodsData)->sortBy('period_number')->values();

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

            // Check for duplicate period numbers
            $duplicateCount = collect($periodsData)->where('period_number', $period['period_number'])->count();
            if ($duplicateCount > 1) {
                $errors[] = "Duplicate period number: {$period['period_number']}";
            }
        }

        return $errors;
    }

    /**
     * Check if periods have timetable dependencies
     */
    private function hasTimetableDependencies(int $schoolId, ?int $classId): bool
    {
        return Timetable::whereHas('class', function($query) use ($schoolId) {
            $query->where('school_id', $schoolId);
        })
        ->whereHas('period', function($query) use ($schoolId, $classId) {
            $query->where('school_id', $schoolId);
            if ($classId) {
                $query->where('class_id', $classId);
            } else {
                $query->whereNull('class_id');
            }
        })
        ->where('is_active', true)
        ->exists();
    }

    /**
     * Create new periods and migrate timetable entries
     */
    private function createNewPeriodsWithTimetableMigration(array $periodsData, int $schoolId, ?int $classId): void
    {
        // Get existing periods with their timetable entries
        $existingPeriods = Period::where('school_id', $schoolId)
            ->where('class_id', $classId)
            ->where('is_active', true)
            ->with('timetableEntries')
            ->get();

        // Create new periods
        $newPeriods = [];
        foreach ($periodsData as $periodData) {
            $newPeriod = Period::create([
                'school_id' => $schoolId,
                'class_id' => $classId,
                'period_number' => $periodData['period_number'],
                'start_time' => $periodData['start_time'],
                'end_time' => $periodData['end_time'],
                'name' => $periodData['name'],
                'type' => $periodData['type'],
                'is_active' => true,
            ]);
            $newPeriods[$periodData['period_number']] = $newPeriod;
        }

        // Migrate timetable entries to new periods
        foreach ($existingPeriods as $oldPeriod) {
            $newPeriod = $newPeriods[$oldPeriod->period_number] ?? null;
            if ($newPeriod) {
                $oldPeriod->timetableEntries()->update(['period_id' => $newPeriod->id]);
            }
        }

        // Deactivate old periods
        Period::where('school_id', $schoolId)
            ->where('class_id', $classId)
            ->where('is_active', true)
            ->whereNotIn('id', collect($newPeriods)->pluck('id'))
            ->update(['is_active' => false]);
    }

    /**
     * Replace periods (safe when no timetable dependencies)
     */
    private function replacePeriods(array $periodsData, int $schoolId, ?int $classId): void
    {
        // Delete existing periods
        Period::where('school_id', $schoolId)
            ->where('class_id', $classId)
            ->delete();

        // Create new periods
        foreach ($periodsData as $periodData) {
            Period::create([
                'school_id' => $schoolId,
                'class_id' => $classId,
                'period_number' => $periodData['period_number'],
                'start_time' => $periodData['start_time'],
                'end_time' => $periodData['end_time'],
                'name' => $periodData['name'],
                'type' => $periodData['type'],
                'is_active' => true,
            ]);
        }
    }

    /**
     * Get periods for a school/class combination
     */
    public function getPeriods(int $schoolId, ?int $classId = null): \Illuminate\Database\Eloquent\Collection
    {
        return Period::where('school_id', $schoolId)
            ->where('class_id', $classId)
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();
    }

    /**
     * Check if a period can be safely deleted
     */
    public function canDeletePeriod(Period $period): bool
    {
        return !$period->timetableEntries()->where('is_active', true)->exists();
    }

    /**
     * Safely delete a period
     */
    public function deletePeriod(Period $period): array
    {
        try {
            if (!$this->canDeletePeriod($period)) {
                return [
                    'success' => false,
                    'message' => 'Cannot delete period. It has active timetable entries.'
                ];
            }

            $period->delete();

            return [
                'success' => true,
                'message' => 'Period deleted successfully.'
            ];

        } catch (\Exception $e) {
            Log::error('Period deletion failed:', [
                'error' => $e->getMessage(),
                'period_id' => $period->id
            ]);

            return [
                'success' => false,
                'message' => 'Failed to delete period: ' . $e->getMessage()
            ];
        }
    }
}
