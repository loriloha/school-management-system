<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Attendance;
use App\Models\Classes;
use App\Models\Student;
use App\Models\Timetable;
use App\Models\Teacher;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TeacherDashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        // Ensure teacher record exists
        if (!$user->teacher) {
            $teacher = $this->createTeacherRecord($user);
            if (!$teacher) {
                return redirect()->back()->with('error', 'Unable to create teacher profile. Please contact administrator.');
            }
        }

        $teacherId = $user->teacher->id;
        $schoolId = $user->school_id;

        // Get teacher's classes
        $classes = Classes::where('school_id', $schoolId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->withCount(['students'])
            ->get();

        // Get today's classes
        $today = Carbon::today()->format('l');
        $todayClasses = Timetable::where('teacher_id', $teacherId)
            ->where('day', strtolower($today))
            ->with(['class', 'subject', 'period']) // Add period to the relationship
            ->join('periods', 'timetables.period_id', '=', 'periods.id') // Join with periods table
            ->orderBy('periods.start_time') // Order by start_time from periods table
            ->select('timetables.*') // Select only timetable columns
            ->get();

        // Safely get assignments (handle case where table doesn't exist)
        try {
            $pendingAssignments = Assignment::where('teacher_id', $teacherId)
                ->where('due_date', '>=', now())
                ->with(['class'])
                ->get()
                ->map(function ($assignment) {
                    $assignment->submitted_count = $assignment->submissions()->count();
                    $assignment->total_students = $assignment->class->students_count ?? 0;
                    return $assignment;
                });
        } catch (\Exception $e) {
            \Log::warning('Assignments table not found, using empty collection');
            $pendingAssignments = collect([]);
        }

        // Initialize attendance data with default values
        $attendanceData = [];
        $weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

        for ($i = 0; $i < 5; $i++) {
            $date = Carbon::now()->startOfWeek()->addDays($i);

            // Default values
            $attendanceRate = 0;

            try {
                $presentCount = Attendance::whereHas('student', function ($query) use ($teacherId) {
                    $query->whereHas('class', function ($q) use ($teacherId) {
                        $q->whereHas('teachers', function ($q2) use ($teacherId) {
                            $q2->where('teacher_id', $teacherId);
                        });
                    });
                })
                    ->whereDate('date', $date)
                    ->where('status', 'present')
                    ->count();

                $totalStudents = Student::whereHas('class', function ($query) use ($teacherId) {
                    $query->whereHas('teachers', function ($q) use ($teacherId) {
                        $q->where('teacher_id', $teacherId);
                    });
                })->count();

                $attendanceRate = $totalStudents > 0 ? round(($presentCount / $totalStudents) * 100) : 0;
            } catch (\Exception $e) {
                \Log::warning('Error calculating attendance data for date: ' . $date->format('Y-m-d'), ['error' => $e->getMessage()]);
                $attendanceRate = 0;
            }

            $attendanceData[] = [
                'day' => $weekDays[$i],
                'rate' => $attendanceRate
            ];
        }

        // Fix the active_subjects count
        $activeSubjects = $user->teacher->subjects()->count();

        // Safely get graded assignments count
        try {
            $gradedAssignmentsCount = Assignment::where('teacher_id', $teacherId)
                ->whereHas('submissions', function ($query) {
                    $query->whereNotNull('grade');
                })
                ->count();
        } catch (\Exception $e) {
            $gradedAssignmentsCount = 0;
        }

        // Ensure stats array has all required fields with safe defaults
        $stats = [
            'teacher_name' => $user->first_name . ' ' . $user->last_name,
            'todays_classes' => $todayClasses->count(),
            'total_students' => $classes->sum('students_count') ?? 0,
            'pending_assignments' => $pendingAssignments->count(),
            'attendance_rate' => collect($attendanceData)->avg('rate') ?? 0,
            'completed_classes' => $todayClasses->where('start_time', '<', now()->format('H:i:s'))->count(),
            'present_today' => 0,
            'graded_assignments' => $gradedAssignmentsCount,
            'total_classes' => $classes->count(),
            'active_subjects' => $activeSubjects,
            'attendance_data' => [
                'labels' => collect($attendanceData)->pluck('day')->toArray() ?? $weekDays,
                'data' => collect($attendanceData)->pluck('rate')->toArray() ?? array_fill(0, 5, 0),
            ],
        ];

        return Inertia::render('School/Teacher/Dashboard', [
            'stats' => $stats,
            'upcomingClasses' => $todayClasses->map(function ($class) {
                return [
                    'id' => $class->id,
                    'name' => $class->class->name . ' ' . ($class->class->section ?: ''),
                    'subject' => $class->subject->name,
                    'start_time' => $class->start_time,
                    'end_time' => $class->end_time,
                    'status' => $class->start_time < now()->format('H:i:s') ? 'completed' : 'upcoming'
                ];
            })->toArray(),
            'recentAssignments' => $pendingAssignments->map(function ($assignment) {
                return [
                    'id' => $assignment->id,
                    'title' => $assignment->title,
                    'class_name' => $assignment->class->name . ' ' . ($assignment->class->section ?: ''),
                    'due_date' => $assignment->due_date->format('M j, Y'),
                    'status' => $assignment->due_date->isPast() ? 'overdue' : 'pending',
                    'submitted_count' => $assignment->submitted_count,
                    'total_students' => $assignment->total_students
                ];
            })->toArray(),
        ]);
    }

    /**
     * Create a teacher record for the user
     */
    protected function createTeacherRecord($user)
    {
        try {
            $teacher = Teacher::create([
                'user_id' => $user->id,
                'school_id' => $user->school_id,
                'employee_id' => 'TCH-' . $user->id . '-' . time(),
                'qualification' => 'bachelors',
                'specialization' => 'General',
                'years_of_experience' => 0,
                'joining_date' => now(),
                'employment_type' => 'full_time',
                'status' => 'active',
            ]);

            \Log::info("Created teacher record for user", [
                'user_id' => $user->id,
                'teacher_id' => $teacher->id
            ]);

            return $teacher;
        } catch (\Exception $e) {
            \Log::error('Failed to create teacher record: ' . $e->getMessage());
            return null;
        }
    }
}
