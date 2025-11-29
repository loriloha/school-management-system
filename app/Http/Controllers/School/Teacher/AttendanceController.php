<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classes;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function index()
    {
        $teacher = auth()->user();

        // Check if teacher profile exists
        if (!$teacher->teacher) {
            return redirect()->back()->with('error', 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;
        $schoolId = $teacher->school_id;

        // Get teacher's classes with attendance summary
        $classes = Classes::where('school_id', $schoolId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->withCount(['students'])
            ->get()
            ->map(function ($class) {
                $todayAttendance = Attendance::where('class_id', $class->id)
                    ->whereDate('date', today())
                    ->get();

                $class->present_today = $todayAttendance->where('status', 'present')->count();
                $class->absent_today = $todayAttendance->where('status', 'absent')->count();
                $class->attendance_marked = $todayAttendance->count() > 0;

                return $class;
            });

        // Get weekly attendance summary - FIXED: Use proper relationship path
        $weekStart = Carbon::now()->startOfWeek();
        $weekEnd = Carbon::now()->endOfWeek();

        $weeklyAttendance = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereBetween('date', [$weekStart, $weekEnd])
            ->get()
            ->groupBy('date')
            ->map(function ($records, $date) {
                return [
                    'date' => $date,
                    'present' => $records->where('status', 'present')->count(),
                    'absent' => $records->where('status', 'absent')->count(),
                    'late' => $records->where('status', 'late')->count(),
                    'total' => $records->count()
                ];
            })
            ->values();

        // Calculate stats for the dashboard
        $totalStudents = Student::whereHas('class', function ($query) use ($teacherId) {
            $query->whereHas('teachers', function ($q) use ($teacherId) {
                $q->where('teacher_id', $teacherId);
            });
        })->count();

        $todaysPresent = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereDate('date', today())
            ->where('status', 'present')
            ->count();

        $todaysRate = $totalStudents > 0 ? round(($todaysPresent / $totalStudents) * 100) : 0;

        // Calculate weekly average
        $weeklyPresent = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereBetween('date', [$weekStart, $weekEnd])
            ->where('status', 'present')
            ->count();

        $weeklyTotal = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereBetween('date', [$weekStart, $weekEnd])
            ->count();

        $weeklyAverage = $weeklyTotal > 0 ? round(($weeklyPresent / $weeklyTotal) * 100) : 0;

        // Calculate monthly average
        $monthStart = Carbon::now()->startOfMonth();
        $monthEnd = Carbon::now()->endOfMonth();

        $monthlyPresent = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereBetween('date', [$monthStart, $monthEnd])
            ->where('status', 'present')
            ->count();

        $monthlyTotal = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->whereBetween('date', [$monthStart, $monthEnd])
            ->count();

        $monthlyAverage = $monthlyTotal > 0 ? round(($monthlyPresent / $monthlyTotal) * 100) : 0;

        $stats = [
            'todays_rate' => $todaysRate,
            'todays_present' => $todaysPresent,
            'total_students' => $totalStudents,
            'weekly_average' => $weeklyAverage,
            'monthly_average' => $monthlyAverage,
            'total_classes' => $classes->count(),
        ];

        return Inertia::render('School/Teacher/Attendance/Index', [
            'classes' => $classes,
            'weeklyAttendance' => $weeklyAttendance,
            'stats' => $stats,
            'today' => today()->format('Y-m-d'),
        ]);
    }

    public function today($classId)
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;

        $class = Classes::where('id', $classId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['students.user'])
            ->firstOrFail();

        // Get today's attendance records
        $todayAttendance = Attendance::where('class_id', $classId)
            ->whereDate('date', today())
            ->get()
            ->keyBy('student_id');

        $students = $class->students->map(function ($student) use ($todayAttendance) {
            $attendance = $todayAttendance->get($student->id);
            return [
                'id' => $student->id,
                'name' => $student->user->first_name . ' ' . $student->user->last_name,
                'admission_number' => $student->admission_number,
                'attendance' => $attendance ? [
                    'status' => $attendance->status,
                    'remarks' => $attendance->remarks
                ] : null
            ];
        });

        return Inertia::render('School/Teacher/Attendance/Today', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name . ' ' . ($class->section ?: ''),
            ],
            'students' => $students,
            'today' => today()->format('Y-m-d'),
        ]);
    }

    public function mark(Request $request, $classId)
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;

        // Verify teacher has access to this class
        $class = Classes::where('id', $classId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->firstOrFail();

        $request->validate([
            'attendance' => 'required|array',
            'attendance.*.student_id' => 'required|exists:students,id',
            'attendance.*.status' => 'required|in:present,absent,late,excused,half_day',
            'attendance.*.remarks' => 'nullable|string|max:500',
        ]);

        foreach ($request->attendance as $record) {
            Attendance::updateOrCreate(
                [
                    'student_id' => $record['student_id'],
                    'class_id' => $classId,
                    'date' => today(),
                ],
                [
                    'status' => $record['status'],
                    'remarks' => $record['remarks'] ?? null,
                    'recorded_by' => $teacher->id,
                ]
            );
        }

        return redirect()->route('teacher.attendance.today', $classId)
            ->with('success', 'Attendance marked successfully.');
    }

    public function history(Request $request, $classId = null)
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;

        // Get teacher's classes for dropdown
        $classes = Classes::where('school_id', $teacher->school_id)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->get();

        // Build query for attendance records with aggregation
        $attendanceQuery = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->selectRaw('
        date,
        class_id,
        COUNT(*) as total,
        SUM(CASE WHEN status = "present" THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = "absent" THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = "late" THEN 1 ELSE 0 END) as late,
        SUM(CASE WHEN status = "excused" THEN 1 ELSE 0 END) as excused,
        SUM(CASE WHEN status = "half_day" THEN 1 ELSE 0 END) as half_day
    ')
            ->groupBy('date', 'class_id')
            ->with(['class'])
            ->orderBy('date', 'desc');

        // Apply filters
        if ($request->search) {
            $attendanceQuery->whereHas('class', function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->class_id) {
            $attendanceQuery->where('class_id', $request->class_id);
        }

        if ($request->date) {
            $attendanceQuery->whereDate('date', $request->date);
        }

        $attendance = $attendanceQuery->paginate(15);

        $studentDetails = [];
        $classDetail = null;

        if ($classId) {
            // Get class details
            $classDetail = Classes::where('id', $classId)
                ->whereHas('teachers', function ($query) use ($teacherId) {
                    $query->where('teacher_id', $teacherId);
                })
                ->first();

            // Get detailed student attendance data for the specific class
            $studentDetails = Attendance::where('class_id', $classId)
                ->with(['student.user'])
                ->when($request->date, function ($query, $date) {
                    $query->whereDate('date', $date);
                })
                ->get()
                ->map(function ($attendance) {
                    return [
                        'admission_number' => $attendance->student->admission_number,
                        'name' => $attendance->student->user->first_name . ' ' . $attendance->student->user->last_name,
                        'attendance_date' => $attendance->date,
                        'status' => $attendance->status,
                        'remarks' => $attendance->remarks,
                    ];
                });
        }

        return Inertia::render('School/Teacher/Attendance/History', [
            'attendance' => $attendance,
            'filters' => $request->only(['search', 'class_id', 'date']),
            'classes' => $classes,
            'class' => $classDetail, 
            'studentDetails' => $studentDetails,
        ]);
    }

    public function reports()
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;
        $currentYear = now()->year;
        $currentMonth = now()->month;

        // Get classes with student counts and attendance data in one query
        $classes = Classes::whereHas('teachers', function ($query) use ($teacherId) {
            $query->where('teacher_id', $teacherId);
        })
            ->withCount('students')
            ->get();

        $monthlyStats = $classes->map(function ($class) use ($currentYear, $currentMonth) {
            // Get attendance records for this class in current month
            $attendance = Attendance::where('class_id', $class->id)
                ->whereYear('date', $currentYear)
                ->whereMonth('date', $currentMonth)
                ->get();

            $totalRecords = $attendance->count();
            $presentCount = $attendance->where('status', 'present')->count();

            return [
                'class_id' => $class->id,
                'class_name' => $class->name . ' ' . ($class->section ?: ''),
                'total_students' => $class->students_count,
                'attendance_rate' => $totalRecords > 0 ? round(($presentCount / $totalRecords) * 100, 2) : 0,
                'present' => $presentCount,
                'absent' => $attendance->where('status', 'absent')->count(),
                'late' => $attendance->where('status', 'late')->count(),
            ];
        });

        return Inertia::render('School/Teacher/Attendance/Reports', [
            'monthlyStats' => $monthlyStats,
            'currentMonth' => now()->format('F Y'),
        ]);
    }
    public function allHistory(Request $request)
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;

        // Get teacher's classes for dropdown
        $classes = Classes::where('school_id', $teacher->school_id)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->get();

        // Build query for attendance records across all classes
        $attendanceQuery = Attendance::whereHas('student', function ($query) use ($teacherId) {
            $query->whereHas('class', function ($q) use ($teacherId) {
                $q->whereHas('teachers', function ($q2) use ($teacherId) {
                    $q2->where('teacher_id', $teacherId);
                });
            });
        })
            ->selectRaw('
                date,
                class_id,
                COUNT(*) as total,
                SUM(CASE WHEN status = "present" THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = "absent" THEN 1 ELSE 0 END) as absent,
                SUM(CASE WHEN status = "late" THEN 1 ELSE 0 END) as late,
                SUM(CASE WHEN status = "excused" THEN 1 ELSE 0 END) as excused,
                SUM(CASE WHEN status = "half_day" THEN 1 ELSE 0 END) as half_day
            ')
            ->groupBy('date', 'class_id')
            ->with(['class'])
            ->orderBy('date', 'desc');

        // Apply filters
        if ($request->search) {
            $attendanceQuery->whereHas('class', function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->class_id) {
            $attendanceQuery->where('class_id', $request->class_id);
        }

        if ($request->date) {
            $attendanceQuery->whereDate('date', $request->date);
        }

        $attendance = $attendanceQuery->paginate(15);

        return Inertia::render('School/Teacher/Attendance/History', [
            'attendance' => $attendance,
            'filters' => $request->only(['search', 'class_id', 'date']),
            'classes' => $classes,
            // No class detail since this is for all classes
        ]);
    }


    public function dailyAttendance($classId, $date)
    {
        $teacher = auth()->user();

        if (!$teacher->teacher) {
            abort(403, 'Teacher profile not found.');
        }

        $teacherId = $teacher->teacher->id;

        // Verify teacher has access to this class
        $class = Classes::where('id', $classId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['students.user'])
            ->firstOrFail();

        // Get attendance records for the specific date
        $attendance = Attendance::where('class_id', $classId)
            ->whereDate('date', $date)
            ->with(['student.user'])
            ->get();

        $students = $class->students->map(function ($student) use ($attendance) {
            $attendanceRecord = $attendance->firstWhere('student_id', $student->id);
            return [
                'id' => $student->id,
                'name' => $student->user->first_name . ' ' . $student->user->last_name,
                'admission_number' => $student->admission_number,
                'status' => $attendanceRecord ? $attendanceRecord->status : 'Not Marked',
                'remarks' => $attendanceRecord ? $attendanceRecord->remarks : null,
            ];
        });

        return Inertia::render('School/Teacher/Attendance/Daily', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name . ' ' . ($class->section ?: ''),
            ],
            'students' => $students,
            'date' => $date,
            'attendance_date' => Carbon::parse($date)->format('F j, Y'),
        ]);
    }
}
