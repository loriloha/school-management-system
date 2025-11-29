<?php

namespace App\Http\Controllers\School\Admin;

use Inertia\Inertia;
use App\Models\Period;
use App\Models\Classes;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Log;

class TimetableController extends Controller
{
    public function index(Request $request)
    {
        $classId = $request->query('class_id');
        
        $timetableData = [];
        if ($classId) {
            $timetableData = Timetable::with(['class', 'subject', 'teacher.user', 'period'])
                ->where('class_id', $classId)
                ->where('is_active', true)
                ->get()
                ->groupBy('day')
                ->toArray();
        }
        
        $classes = Classes::where('school_id', auth()->user()->school_id)->get();
        
        // Load periods properly
        $classPeriods = collect();
        if ($classId) {
            $classPeriods = Period::where('school_id', auth()->user()->school_id)
                ->where('class_id', $classId)
                ->where('is_active', true)
                ->orderBy('period_number')
                ->get();
        }
        $schoolWidePeriods = Period::where('school_id', auth()->user()->school_id)
            ->whereNull('class_id')
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();
        $periods = $classPeriods->isNotEmpty() ? $classPeriods : $schoolWidePeriods;

        $allTimetables = Timetable::with(['class', 'subject', 'teacher.user', 'period'])
            ->whereHas('class', function($query) {
                $query->where('school_id', auth()->user()->school_id);
            })
            ->where('is_active', true)
            ->get();

        return Inertia::render('School/Admin/Timetable/Index', [
            'classes' => $classes,
            'periods' => $periods,
            'timetableData' => $timetableData,
            'allTimetables' => $allTimetables,
            'selectedClassId' => $classId,
            'days' => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
        ]);
    }

    public function getClassPeriods($classId)
    {
        $schoolId = auth()->user()->school_id;

        $classPeriods = Period::where('school_id', $schoolId)
            ->where('class_id', $classId)
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();

        $schoolPeriods = Period::where('school_id', $schoolId)
            ->whereNull('class_id')
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();

        return response()->json([
            'periods' => $classPeriods->isNotEmpty() ? $classPeriods : $schoolPeriods,
            'hasCustomPeriods' => $classPeriods->isNotEmpty(),
        ]);
    }

    public function edit($timetableId)
    {
        $timetable = Timetable::with(['class', 'subject', 'teacher.user', 'period'])
            ->where('id', $timetableId)
            ->whereHas('class', function($query) {
                $query->where('school_id', auth()->user()->school_id);
            })
            ->firstOrFail();

        $schoolId = auth()->user()->school_id;
        
        $classes = Classes::where('school_id', $schoolId)->get();
        $subjects = Subject::where('school_id', $schoolId)->get();
        $teachers = Teacher::with('user')->where('school_id', $schoolId)->get();
        
        $periods = Period::where('school_id', $schoolId)
                         ->where('is_active', true)
                         ->orderBy('period_number')
                         ->get();

        return Inertia::render('School/Admin/Timetable/Index', [
            'timetable' => $timetable,
            'classes' => $classes,
            'subjects' => $subjects,
            'teachers' => $teachers,
            'periods' => $periods
        ]);
    }

    public function update(Request $request, $timetableId)
    {
        try {
            DB::beginTransaction();

            $timetable = Timetable::where('id', $timetableId)
                ->whereHas('class', function($query) {
                    $query->where('school_id', auth()->user()->school_id);
                })
                ->firstOrFail();

            $validated = $request->validate([
                'class_id' => 'required|exists:classes,id',
                'subject_id' => 'required|exists:subjects,id',
                'teacher_id' => 'required|exists:teachers,id',
                'day' => 'required|in:monday,tuesday,wednesday,thursday,friday,saturday',
                'period_id' => 'required|exists:periods,id',
                'room' => 'nullable|string|max:255',
            ]);

            // Check for class conflict (excluding current timetable)
            $classConflict = Timetable::where('class_id', $validated['class_id'])
                ->where('day', $validated['day'])
                ->where('period_id', $validated['period_id'])
                ->where('id', '!=', $timetableId)
                ->exists();

            if ($classConflict) {
                return redirect()->back()->with('error', 'This class already has a subject scheduled for this time slot.');
            }

            // Check for teacher conflict (excluding current timetable)
            $teacherConflict = Timetable::where('teacher_id', $validated['teacher_id'])
                ->where('day', $validated['day'])
                ->where('period_id', $validated['period_id'])
                ->where('id', '!=', $timetableId)
                ->exists();

            if ($teacherConflict) {
                return redirect()->back()->with('error', 'This teacher is already assigned to another class during this time slot.');
            }

            // Update timetable entry
            $timetable->update([
                'class_id' => $validated['class_id'],
                'subject_id' => $validated['subject_id'],
                'teacher_id' => $validated['teacher_id'],
                'period_id' => $validated['period_id'],
                'day' => $validated['day'],
                'room' => $validated['room'],
            ]);

            DB::commit();

            return redirect()->route('school-admin.timetable.index')->with('success', 'Timetable entry updated successfully.');

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Failed to update timetable: ' . $e->getMessage());
        }
    }

    public function destroy($timetableId)
    {
        try {
            $timetable = Timetable::where('id', $timetableId)
                ->whereHas('class', function($query) {
                    $query->where('school_id', auth()->user()->school_id);
                })
                ->firstOrFail();

            $timetable->delete();

            return redirect()->route('school-admin.timetable.index')->with('success', 'Timetable entry deleted successfully.');

        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to delete timetable: ' . $e->getMessage());
        }
    }

    public function getTimetableData(Request $request)
    {
        $classId = $request->query('class_id');
        $day = $request->query('day');

        if (!$classId || !$day) {
            return response()->json(['error' => 'Class ID and day are required'], 400);
        }

        $timetable = Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $classId)
            ->where('day', $day)
            ->where('is_active', true)
            ->orderBy('period.period_number')
            ->get();

        return response()->json($timetable);
    }

    public function getAvailablePeriods(Request $request)
    {
        $classId = $request->query('class_id');
        $day = $request->query('day');

        if (!$classId || !$day) {
            return response()->json(['error' => 'Class ID and day are required'], 400);
        }

        // Get all periods for the class
        $periods = Period::where('school_id', auth()->user()->school_id)
            ->where(function($query) use ($classId) {
                $query->where('class_id', $classId)
                      ->orWhereNull('class_id');
            })
            ->where('is_active', true)
            ->orderBy('period_number')
            ->get();

        // Get occupied periods for the day
        $occupiedPeriodIds = Timetable::where('class_id', $classId)
            ->where('day', $day)
            ->where('is_active', true)
            ->pluck('period_id')
            ->toArray();

        // Filter available periods
        $availablePeriods = $periods->filter(function($period) use ($occupiedPeriodIds) {
            return !in_array($period->id, $occupiedPeriodIds);
        });

        return response()->json($availablePeriods->values());
    }

    public function getSubjectsByClass($classId)
{
    try {
        Log::info('Getting subjects for class', ['class_id' => $classId]);

        // Find the class and load its assigned subjects with class-specific teacher assignments
        $class = Classes::with(['subjects' => function ($query) {
            $query->with(['teachers.user'])->withPivot('teacher_id');
        }])->find($classId);
        
        if (!$class) {
            return response()->json(['error' => 'Class not found'], 404);
        }

        // Get subjects assigned to this class with their class-specific teachers
        $subjects = $class->subjects->map(function ($subject) use ($class) {
            // Get the teacher specifically assigned to teach this subject in this class
            $classAssignedTeacher = null;
            if ($subject->pivot->teacher_id) {
                $teacher = \App\Models\Teacher::with('user')
                    ->find($subject->pivot->teacher_id);
                if ($teacher) {
                    $classAssignedTeacher = [
                        'id' => $teacher->id,
                        'name' => $teacher->user ? 
                            $teacher->user->first_name . ' ' . $teacher->user->last_name : 
                            'Unknown Teacher',
                        'employee_id' => $teacher->employee_id,
                    ];
                }
            }

            // If no class-specific teacher, use any qualified teacher for this subject
            $availableTeachers = $subject->teachers->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user ? 
                        $teacher->user->first_name . ' ' . $teacher->user->last_name : 
                        'Unknown Teacher',
                    'employee_id' => $teacher->employee_id,
                ];
            });

            // Prefer class-assigned teacher, fall back to available teachers
            $teachers = $classAssignedTeacher ? [$classAssignedTeacher] : $availableTeachers->toArray();

            return [
                'id' => $subject->id,
                'name' => $subject->name,
                'code' => $subject->code,
                'class_assigned_teacher_id' => $subject->pivot->teacher_id,
                'teachers' => $teachers
            ];
        });

        Log::info('Class subjects loaded successfully', [
            'class_id' => $classId,
            'class_name' => $class->name,
            'subjects_count' => $subjects->count()
        ]);

        // FIXED: Correct array syntax using [] instead of {}
        return response()->json([
            'subjects' => $subjects,
            'class' => [
                'id' => $class->id,
                'name' => $class->name,
                'section' => $class->section,
            ]
        ]);

    } catch (\Exception $e) {
        Log::error('Failed to get subjects by class', [
            'class_id' => $classId,
            'error' => $e->getMessage()
        ]);

        return response()->json([
            'error' => 'Failed to load subjects: ' . $e->getMessage()
        ], 500);
    }
}

    public function bulkUpdate(Request $request)
{
    try {
        DB::beginTransaction();

        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'updates' => 'required|array',
            'updates.*.day' => 'required|in:monday,tuesday,wednesday,thursday,friday,saturday',
            'updates.*.period_id' => 'required|exists:periods,id',
            'updates.*.subject_id' => 'nullable|exists:subjects,id',
            'updates.*.teacher_id' => 'nullable|exists:teachers,id',
            'updates.*.room' => 'nullable|string|max:255',
        ]);

        $classId = $validated['class_id'];
        $updates = $validated['updates'];

        // Get all period IDs that are being updated
        $updatedPeriodIds = collect($updates)->pluck('period_id')->unique()->filter();
        
        // Only delete timetable entries for the periods that are being updated
        if ($updatedPeriodIds->isNotEmpty()) {
            Timetable::where('class_id', $classId)
                ->whereIn('period_id', $updatedPeriodIds)
                ->delete();
        }

        $createdEntries = [];

        foreach ($updates as $update) {
            // Skip empty slots (where subject_id or teacher_id is null)
            if (empty($update['subject_id']) || empty($update['teacher_id'])) {
                continue;
            }

            // Check for duplicate slots in the current request
            $slotKey = $classId . '-' . $update['day'] . '-' . $update['period_id'];
            if (in_array($slotKey, $createdEntries)) {
                throw new \Exception("Duplicate entry detected for {$update['day']} period {$update['period_id']}. Each time slot can only have one subject.");
            }

            // Get the period details for time-based checks
            $period = Period::find($update['period_id']);
            if (!$period) {
                throw new \Exception("Invalid period ID: {$update['period_id']}");
            }

            // Check for class conflict using period_id (simple check)
            $classConflict = Timetable::where('class_id', $classId)
                ->where('day', $update['day'])
                ->where('period_id', $update['period_id'])
                ->exists();

            if ($classConflict) {
                throw new \Exception("Class already has a subject scheduled for {$update['day']} at this time slot.");
            }

            // Check for teacher conflict using TIME-BASED comparison (important!)
            $teacherTimeConflict = Timetable::where('teacher_id', $update['teacher_id'])
                ->where('day', $update['day'])
                ->whereHas('period', function($query) use ($period) {
                    // Compare only the time portion, ignore dates
                    $query->where('start_time', $period->start_time)
                          ->where('end_time', $period->end_time);
                })
                ->where('class_id', '!=', $classId) // Exclude current class
                ->exists();

            if ($teacherTimeConflict) {
                // Get the conflicting class name for better error message
                $conflictingClass = Timetable::with(['class', 'period'])
                    ->where('teacher_id', $update['teacher_id'])
                    ->where('day', $update['day'])
                    ->whereHas('period', function($query) use ($period) {
                        $query->where('start_time', $period->start_time)
                              ->where('end_time', $period->end_time);
                    })
                    ->first();

                $className = $conflictingClass && $conflictingClass->class ? 
                    $conflictingClass->class->name : 'another class';
                
                throw new \Exception("Teacher is already teaching {$className} during {$update['day']} at {$period->start_time} - {$period->end_time}");
            }

            // Create new entry
            Timetable::create([
                'class_id' => $classId,
                'subject_id' => $update['subject_id'],
                'teacher_id' => $update['teacher_id'],
                'period_id' => $update['period_id'],
                'day' => $update['day'],
                'room' => $update['room'] ?? null,
                'is_active' => true,
            ]);

            $createdEntries[] = $slotKey;
        }

        DB::commit();

        return redirect()->route('school-admin.timetable.index', ['class_id' => $classId])
            ->with('success', 'Timetable updated successfully');

    } catch (\Exception $e) {
        DB::rollBack();
        
        Log::error('Bulk timetable update failed', [
            'error' => $e->getMessage(),
            'request' => $request->all()
        ]);

        return redirect()->back()
            ->with('error', 'Failed to update timetable: ' . $e->getMessage())
            ->withInput();
    }
}

    public function checkAvailability(Request $request)
    {
        try {
            Log::info('Availability check called', $request->all());

            $validated = $request->validate([
                'teacher_id' => 'required|exists:teachers,id',
                'class_id' => 'required|exists:classes,id',
                'day' => 'required|in:monday,tuesday,wednesday,thursday,friday,saturday',
                'period_id' => 'required|exists:periods,id',
                'timetable_id' => 'nullable|exists:timetables,id',
            ]);

            $conflicts = [];
            $timetableId = $validated['timetable_id'] ?? null;

            // Check teacher availability
            $teacherQuery = Timetable::where('teacher_id', $validated['teacher_id'])
                ->where('day', $validated['day'])
                ->where('period_id', $validated['period_id'])
                ->where('is_active', true);

            // Exclude current timetable entry if provided
            if ($timetableId) {
                $teacherQuery->where('id', '!=', $timetableId);
            }

            $teacherConflict = $teacherQuery->first();

            if ($teacherConflict) {
                $teacherConflict->load(['class', 'subject']);
                $className = $teacherConflict->class ? $teacherConflict->class->name : 'Unknown Class';
                $subjectName = $teacherConflict->subject ? $teacherConflict->subject->name : 'Unknown Subject';
                
                $conflicts['teacher'] = "Teacher is already teaching {$subjectName} for {$className} at this time.";
            }

            // Check class availability
            $classQuery = Timetable::where('class_id', $validated['class_id'])
                ->where('day', $validated['day'])
                ->where('period_id', $validated['period_id'])
                ->where('is_active', true);

            // Exclude current timetable entry if provided
            if ($timetableId) {
                $classQuery->where('id', '!=', $timetableId);
            }

            $classConflict = $classQuery->first();

            if ($classConflict) {
                $classConflict->load(['subject', 'teacher.user']);
                $subjectName = $classConflict->subject ? $classConflict->subject->name : 'Unknown Subject';
                $teacherName = $classConflict->teacher && $classConflict->teacher->user 
                    ? $classConflict->teacher->user->first_name . ' ' . $classConflict->teacher->user->last_name
                    : 'Unknown Teacher';
                
                $conflicts['class'] = "Class already has {$subjectName} with {$teacherName} at this time.";
            }

            Log::info('Availability check result', ['conflicts' => $conflicts]);

            return response()->json([
                'conflicts' => $conflicts,
                'available' => empty($conflicts)
            ]);

        } catch (\Exception $e) {
            Log::error('Availability check failed', [
                'error' => $e->getMessage(),
                'request' => $request->all()
            ]);

            return response()->json([
                'error' => 'Failed to check availability: ' . $e->getMessage()
            ], 500);
        }
    }
}