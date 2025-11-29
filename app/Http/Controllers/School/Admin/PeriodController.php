<?php
namespace App\Http\Controllers\School\Admin;

use Inertia\Inertia;
use App\Models\Period;
use App\Models\Classes;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Services\PeriodManagementService;

class PeriodController extends Controller
{
    protected PeriodManagementService $periodService;

    public function __construct(PeriodManagementService $periodService)
    {
        $this->periodService = $periodService;
    }
    
    public function index()
    {
        $schoolId = auth()->user()->school_id;
        
        $classes = Classes::where('school_id', $schoolId)->get();
        
        // Get only the latest school-wide periods
        $schoolPeriods = Period::where('school_id', $schoolId)
            ->whereNull('class_id')
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();

        // Count timetable entries
        $timetableCount = Timetable::whereHas('class', function($query) use ($schoolId) {
            $query->where('school_id', $schoolId);
        })->count();

        return Inertia::render('School/Admin/Period/Index', [
            'classes' => $classes,
            'schoolPeriods' => $schoolPeriods,
            'timetableCount' => $timetableCount,
        ]);
    }

    public function getClassPeriods($classId)
{
    $schoolId = auth()->user()->school_id;
    $class = Classes::findOrFail($classId);
    
    // Get class-specific periods only
    $classPeriods = Period::where('school_id', $schoolId)
        ->where('class_id', $classId)
        ->where('is_active', true)
        ->orderBy('period_number')
        ->get();

    // Get school-wide periods only
    $schoolPeriods = Period::where('school_id', $schoolId)
        ->whereNull('class_id')
        ->where('is_active', true)
        ->orderBy('period_number')
        ->get();

    // Return JSON response
    return response()->json([
        'classPeriods' => $classPeriods,
        'schoolPeriods' => $schoolPeriods,
        'hasCustomPeriods' => $classPeriods->isNotEmpty(),
        'class' => $class
    ]);
}

    public function store(Request $request)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'periods' => 'required|array',
                'periods.*.period_number' => 'required|integer|min:1',
                'periods.*.start_time' => 'required|date_format:H:i',
                'periods.*.end_time' => 'required|date_format:H:i',
                'periods.*.name' => 'required|string|max:255',
                'periods.*.type' => 'required|in:class,break,lunch,assembly',
                'class_id' => 'nullable|exists:classes,id'
            ]);

            $classId = $validated['class_id'] ?? null;
            $schoolId = auth()->user()->school_id;
            $periods = $validated['periods'];

            // Get existing periods for this class/school
            $existingPeriods = Period::where('school_id', $schoolId)
                ->when($classId, function($query) use ($classId) {
                    return $query->where('class_id', $classId);
                }, function($query) {
                    return $query->whereNull('class_id');
                })
                ->get();

            $updatedPeriods = [];
            $newPeriods = [];

            foreach ($periods as $periodData) {
                // Check if this period already exists
                $existingPeriod = $existingPeriods->first(function($period) use ($periodData) {
                    return $period->period_number == $periodData['period_number'];
                });

                if ($existingPeriod) {
                    // Update existing period - only update if times changed significantly
                    if ($existingPeriod->start_time->format('H:i') !== $periodData['start_time'] || 
                        $existingPeriod->end_time->format('H:i') !== $periodData['end_time']) {
                        
                        // If period has timetable entries, create new period instead of updating
                        if ($existingPeriod->timetableEntries()->exists()) {
                            // Create new period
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
                            
                            // Update timetable entries to use new period
                            $existingPeriod->timetableEntries()->update(['period_id' => $newPeriod->id]);
                            
                            // Deactivate old period
                            $existingPeriod->update(['is_active' => false]);
                            
                            $updatedPeriods[] = $newPeriod;
                        } else {
                            // No timetable entries, safe to update
                            $existingPeriod->update($periodData);
                            $updatedPeriods[] = $existingPeriod;
                        }
                    } else {
                        // Only name/type changed, safe to update
                        $existingPeriod->update([
                            'name' => $periodData['name'],
                            'type' => $periodData['type']
                        ]);
                        $updatedPeriods[] = $existingPeriod;
                    }
                } else {
                    // Create new period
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
                    $newPeriods[] = $newPeriod;
                }
            }

            // Deactivate periods that were removed (but don't delete them if they have timetable entries)
            $remainingPeriodNumbers = collect($periods)->pluck('period_number');
            $periodsToDeactivate = $existingPeriods->filter(function($period) use ($remainingPeriodNumbers) {
                return !$remainingPeriodNumbers->contains($period->period_number);
            });

            foreach ($periodsToDeactivate as $period) {
                if ($period->timetableEntries()->exists()) {
                    // Don't delete, just deactivate
                    $period->update(['is_active' => false]);
                } else {
                    // Safe to delete
                    $period->delete();
                }
            }

            DB::commit();

            $message = 'Periods updated successfully. ' . 
                count($updatedPeriods) . ' periods updated, ' . 
                count($newPeriods) . ' new periods created.';

            return redirect()->back()->with([
                'success' => $message,
                'periods_updated' => count($updatedPeriods),
                'periods_created' => count($newPeriods)
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Failed to save periods: ' . $e->getMessage());
        }
    }

    public function copyToClass(Request $request)
    {
        $schoolId = auth()->user()->school_id;
        
        $request->validate([
            'source_class_id' => 'required',
            'target_class_id' => 'required|exists:classes,id'
        ]);

        try {
            // Use the service to handle period copying
            $result = $this->periodService->copyPeriodsToClass(
                $schoolId,
                $request->source_class_id,
                $request->target_class_id
            );

            if ($result['success']) {
                return redirect()->back()->with('success', $result['message']);
            } else {
                return redirect()->back()->with('error', $result['message']);
            }
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to copy periods: ' . $e->getMessage());
        }
    }

    public function destroyAll(Request $request)
    {
        $schoolId = auth()->user()->school_id;
        
        $request->validate([
            'confirmation' => 'required|string|in:DELETE_ALL_PERIODS',
            'class_id' => 'nullable'
        ]);

        try {
            DB::beginTransaction();

            $classId = $request->class_id === 'school-wide' || $request->class_id === '' ? null : $request->class_id;

            // Delete timetable entries
            $timetableQuery = Timetable::whereHas('class', function($query) use ($schoolId) {
                $query->where('school_id', $schoolId);
            });

            if ($classId) {
                $timetableQuery->where('class_id', $classId);
            }

            $timetableCount = $timetableQuery->count();
            $timetableQuery->delete();

            // Delete periods
            $periodQuery = Period::where('school_id', $schoolId);
            if ($classId) {
                $periodQuery->where('class_id', $classId);
            } else {
                $periodQuery->whereNull('class_id');
            }
            
            $periodCount = $periodQuery->count();
            $periodQuery->delete();

            // Create default periods only for school-wide
            if (!$classId) {
                $this->createDefaultPeriods($schoolId);
            }

            DB::commit();

            $message = $classId 
                ? "All periods ({$periodCount}) and timetable entries ({$timetableCount}) have been reset for this class."
                : "All periods ({$periodCount}) and timetable entries ({$timetableCount}) have been reset. Default school periods have been created.";

            return redirect()->back()->with('success', $message);
                
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Failed to reset periods: ' . $e->getMessage());
        }
    }

    private function createDefaultPeriods($schoolId)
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

        foreach ($defaultPeriods as $period) {
            Period::create([
                'school_id' => $schoolId,
                'class_id' => null,
                'period_number' => $period['period_number'],
                'start_time' => $period['start_time'],
                'end_time' => $period['end_time'],
                'name' => $period['name'],
                'type' => $period['type'],
                'is_active' => true,
            ]);
        }
    }
}