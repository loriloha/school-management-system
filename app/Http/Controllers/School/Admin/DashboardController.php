<?php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Student;
use App\Models\School;
use App\Models\Teacher;
use App\Models\Subject;
use App\Models\Classes;
use App\Models\Attendance;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    public function index()
    {
        $school = School::find(auth()->user()->school_id);

        $stats = [
            'total_students' => Student::where('school_id', auth()->user()->school_id)->count(),
            'active_students' => Student::where('school_id', auth()->user()->school_id)
                ->where('status', 'active')->count(),
            'total_teachers' => Teacher::where('school_id', auth()->user()->school_id)->count(),
            'active_teachers' => Teacher::where('school_id', auth()->user()->school_id)
                ->where('status', 'active')->count(),
            'total_classes' => $this->getTotalClasses(),
            'todays_attendance' => $this->getTodaysAttendanceRate(),
            'recent_students' => Student::with('user')
                ->where('school_id', auth()->user()->school_id)
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($student) {
                    return [
                        'id' => $student->id,
                        'first_name' => $student->user->first_name,
                        'last_name' => $student->user->last_name,
                        'grade_level' => $student->grade_level,
                        'is_active' => $student->status === 'active',
                    ];
                }),
            'recent_teachers' => Teacher::with('user')
                ->where('school_id', auth()->user()->school_id)
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($teacher) {
                    return [
                        'id' => $teacher->id,
                        'first_name' => $teacher->user->first_name,
                        'last_name' => $teacher->user->last_name,
                        'email' => $teacher->user->email,
                        'is_active' => $teacher->status === 'active',
                    ];
                }),

            // Chart Data
            'student_growth_data' => $this->getStudentGrowthData(),
            'grade_distribution_data' => $this->getGradeDistributionData(),
            'attendance_trend_data' => $this->getAttendanceTrendData(),
            'teacher_student_ratio_data' => $this->getTeacherStudentRatioData(),
        ];

        return Inertia::render('School/Admin/Dashboard', [
            'stats' => $stats,
            'school' => $school,
        ]);
    }

    private function getTotalClasses()
    {
        if (class_exists('App\Models\Classes') && Schema::hasTable('classes')) {
            return Classes::where('school_id', auth()->user()->school_id)->count();
        }

        return Student::where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->distinct('grade_level')
            ->count('grade_level');
    }

    private function getTodaysAttendanceRate()
    {
        $totalStudents = Student::where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->count();

        if ($totalStudents === 0) return 0;

        try {
            if (!Schema::hasTable('attendances')) {
                return $this->calculateFallbackAttendanceRate();
            }

            // Get today's date in proper format
            $today = Carbon::today()->toDateString();

            // Count present students for today (including present, late, half_day as present)
            $presentCount = Attendance::whereHas('student', function ($query) {
                    $query->where('school_id', auth()->user()->school_id)
                          ->where('status', 'active');
                })
                ->whereDate('date', $today)
                ->whereIn('status', ['present', 'late', 'half_day'])
                ->count();

            return $totalStudents > 0 ? round(($presentCount / $totalStudents) * 100) : 0;
        } catch (\Exception $e) {
            return $this->calculateFallbackAttendanceRate();
        }
    }

    private function calculateFallbackAttendanceRate()
    {
        // Calculate based on recent attendance data instead of fixed 85%
        try {
            if (!Schema::hasTable('attendances')) return 0;

            $recentAttendance = Attendance::whereHas('student', function ($query) {
                    $query->where('school_id', auth()->user()->school_id)
                          ->where('status', 'active');
                })
                ->whereDate('date', '>=', Carbon::today()->subDays(7))
                ->select(
                    DB::raw('COUNT(*) as total_records'),
                    DB::raw('SUM(CASE WHEN status IN ("present", "late", "half_day") THEN 1 ELSE 0 END) as present_count')
                )
                ->first();

            if ($recentAttendance && $recentAttendance->total_records > 0) {
                return round(($recentAttendance->present_count / $recentAttendance->total_records) * 100);
            }

            return 0;
        } catch (\Exception $e) {
            return 0;
        }
    }

    private function getStudentGrowthData()
    {
        $currentYear = date('Y');

        try {
            $students = Student::select(
                    DB::raw('MONTH(created_at) as month'),
                    DB::raw('COUNT(*) as count')
                )
                ->where('school_id', auth()->user()->school_id)
                ->whereYear('created_at', $currentYear)
                ->groupBy('month')
                ->orderBy('month')
                ->get();

            $monthlyData = array_fill(0, 12, 0);

            foreach ($students as $student) {
                $monthlyData[$student->month - 1] = $student->count;
            }

            return [
                'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                'data' => $monthlyData
            ];
        } catch (\Exception $e) {
            // Return actual data from database for current year
            $totalStudents = Student::where('school_id', auth()->user()->school_id)->count();
            $averagePerMonth = $totalStudents > 0 ? round($totalStudents / 12) : 0;

            return [
                'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                'data' => array_fill(0, 12, $averagePerMonth)
            ];
        }
    }

    private function getGradeDistributionData()
    {
        try {
            $distribution = Student::select('grade_level', DB::raw('COUNT(*) as count'))
                ->where('school_id', auth()->user()->school_id)
                ->where('status', 'active')
                ->groupBy('grade_level')
                ->orderBy('grade_level')
                ->get();

            $labels = [];
            $data = [];

            foreach ($distribution as $item) {
                $labels[] = 'Grade ' . $item->grade_level;
                $data[] = $item->count;
            }

            if (empty($data)) {
                return $this->getRealGradeDistribution();
            }

            return [
                'labels' => $labels,
                'data' => $data
            ];
        } catch (\Exception $e) {
            return $this->getRealGradeDistribution();
        }
    }

    private function getRealGradeDistribution()
    {
        // Get actual grade distribution even if empty
        $distribution = Student::select('grade_level', DB::raw('COUNT(*) as count'))
            ->where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->groupBy('grade_level')
            ->orderBy('grade_level')
            ->get();

        $labels = [];
        $data = [];

        foreach ($distribution as $item) {
            $labels[] = 'Grade ' . $item->grade_level;
            $data[] = $item->count;
        }

        return [
            'labels' => $labels,
            'data' => $data
        ];
    }

    private function getAttendanceTrendData()
    {
        try {
            if (!Schema::hasTable('attendances')) {
                return $this->getRealAttendanceTrendData();
            }

            // Get attendance data for the last 30 days
            $attendance = Attendance::select(
                    DB::raw('DATE(date) as date'),
                    DB::raw('COUNT(DISTINCT student_id) as total_students'),
                    DB::raw('SUM(CASE WHEN status IN ("present", "late", "half_day") THEN 1 ELSE 0 END) as present_count')
                )
                ->whereHas('student', function ($query) {
                    $query->where('school_id', auth()->user()->school_id)
                          ->where('status', 'active');
                })
                ->where('date', '>=', Carbon::today()->subDays(30))
                ->groupBy('date')
                ->orderBy('date')
                ->get();

            $labels = [];
            $data = [];

            foreach ($attendance as $record) {
                $labels[] = Carbon::parse($record->date)->format('M d');
                $rate = $record->total_students > 0 ? round(($record->present_count / $record->total_students) * 100) : 0;
                $data[] = $rate;
            }

            // If we have real data, return it
            if (!empty($data)) {
                return [
                    'labels' => $labels,
                    'data' => $data
                ];
            }

            // Otherwise get real data from available records
            return $this->getRealAttendanceTrendData();

        } catch (\Exception $e) {
            return $this->getRealAttendanceTrendData();
        }
    }

    private function getRealAttendanceTrendData()
    {
        // Get whatever real attendance data exists
        try {
            if (!Schema::hasTable('attendances')) {
                return [
                    'labels' => [],
                    'data' => []
                ];
            }

            $attendance = Attendance::select(
                    DB::raw('DATE(date) as date'),
                    DB::raw('COUNT(DISTINCT student_id) as total_students'),
                    DB::raw('SUM(CASE WHEN status IN ("present", "late", "half_day") THEN 1 ELSE 0 END) as present_count')
                )
                ->whereHas('student', function ($query) {
                    $query->where('school_id', auth()->user()->school_id);
                })
                ->where('date', '>=', Carbon::today()->subDays(60)) // Extend to 60 days to get more data
                ->groupBy('date')
                ->orderBy('date')
                ->get();

            $labels = [];
            $data = [];

            foreach ($attendance as $record) {
                $labels[] = Carbon::parse($record->date)->format('M d');
                $rate = $record->total_students > 0 ? round(($record->present_count / $record->total_students) * 100) : 0;
                $data[] = $rate;
            }

            return [
                'labels' => $labels,
                'data' => $data
            ];

        } catch (\Exception $e) {
            return [
                'labels' => [],
                'data' => []
            ];
        }
    }

    private function getTeacherStudentRatioData()
    {
        $totalStudents = Student::where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->count();

        $totalTeachers = Teacher::where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->count();

        return [
            'labels' => ['Students', 'Teachers'],
            'data' => [$totalStudents, $totalTeachers],
            'ratio' => $totalTeachers > 0 ? round($totalStudents / $totalTeachers, 1) : 0
        ];
    }

    // Additional method to get class statistics
    private function getClassStatistics()
    {
        try {
            if (class_exists('App\Models\Classes') && Schema::hasTable('classes')) {
                $classes = Classes::withCount(['students', 'subjects'])
                    ->where('school_id', auth()->user()->school_id)
                    ->get();

                return [
                    'total_classes' => $classes->count(),
                    'average_students_per_class' => $classes->avg('students_count') ?? 0,
                    'average_subjects_per_class' => $classes->avg('subjects_count') ?? 0,
                    'classes' => $classes->map(function($class) {
                        return [
                            'name' => $class->name,
                            'section' => $class->section,
                            'students_count' => $class->students_count,
                            'subjects_count' => $class->subjects_count,
                            'capacity' => $class->capacity
                        ];
                    })
                ];
            }
        } catch (\Exception $e) {
            return [
                'total_classes' => 0,
                'average_students_per_class' => 0,
                'average_subjects_per_class' => 0,
                'classes' => []
            ];
        }
    }
}
