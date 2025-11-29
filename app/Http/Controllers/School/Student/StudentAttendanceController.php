<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Attendance;

class StudentAttendanceController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;

        if (!$student) {
            return inertia('School/Student/Attendance/Index', [
                'attendance' => [],
                'stats' => [
                    'attendance_rate' => 0,
                    'present_days' => 0,
                    'absent_days' => 0,
                    'late_days' => 0,
                    'total_days' => 0,
                ],
                'currentMonth' => now()->format('F Y'),
            ]);
        }

        $currentMonth = now()->format('Y-m');
        $attendance = Attendance::with('class')
            ->where('student_id', $student->id)
            ->where('date', 'like', $currentMonth . '%')
            ->orderBy('date', 'desc')
            ->get()
            ->groupBy('date');

        $stats = $this->getAttendanceStats($student);

        return inertia('School/Student/Attendance/Index', [
            'attendance' => $attendance,
            'stats' => $stats,
            'currentMonth' => now()->format('F Y'),
        ]);
    }

    public function history()
    {
        $student = Auth::user()->student;

        if (!$student) {
            return inertia('School/Student/Attendance/History', [
                'attendance' => ['data' => []],
                'monthlyStats' => [],
            ]);
        }

        $attendance = Attendance::with('class')
            ->where('student_id', $student->id)
            ->orderBy('date', 'desc')
            ->paginate(30);

        $monthlyStats = $this->getMonthlyStats($student);

        return inertia('School/Student/Attendance/History', [
            'attendance' => $attendance,
            'monthlyStats' => $monthlyStats,
        ]);
    }

    public function reports()
    {
        $student = Auth::user()->student;

        if (!$student) {
            return inertia('School/Student/Attendance/Reports', [
                'monthlyStats' => [],
                'overallStats' => [
                    'total_days' => 0,
                    'present_days' => 0,
                    'attendance_rate' => 0,
                ],
            ]);
        }

        $monthlyStats = $this->getMonthlyStats($student);
        $overallStats = $this->getOverallStats($student);

        return inertia('School/Student/Attendance/Reports', [
            'monthlyStats' => $monthlyStats,
            'overallStats' => $overallStats,
        ]);
    }

    private function getAttendanceStats($student)
    {
        $startOfMonth = now()->startOfMonth();
        $today = now();

        $attendances = Attendance::where('student_id', $student->id)
            ->whereBetween('date', [$startOfMonth, $today])
            ->get();

        $totalDays = $attendances->count();
        $presentDays = $attendances->where('status', 'present')->count();
        $absentDays = $attendances->where('status', 'absent')->count();
        $lateDays = $attendances->where('status', 'late')->count();

        $attendanceRate = $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0;

        return [
            'total_days' => $totalDays,
            'present_days' => $presentDays,
            'absent_days' => $absentDays,
            'late_days' => $lateDays,
            'attendance_rate' => $attendanceRate,
        ];
    }

    private function getMonthlyStats($student)
    {
        $months = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthStart = $date->copy()->startOfMonth();
            $monthEnd = $date->copy()->endOfMonth();

            $attendances = Attendance::where('student_id', $student->id)
                ->whereBetween('date', [$monthStart, $monthEnd])
                ->get();

            $totalDays = $attendances->count();
            $presentDays = $attendances->where('status', 'present')->count();

            $months[] = [
                'month' => $date->format('F Y'),
                'total_days' => $totalDays,
                'present_days' => $presentDays,
                'attendance_rate' => $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0,
            ];
        }

        return $months;
    }

    private function getOverallStats($student)
    {
        $attendances = Attendance::where('student_id', $student->id)->get();

        $totalDays = $attendances->count();
        $presentDays = $attendances->where('status', 'present')->count();

        return [
            'total_days' => $totalDays,
            'present_days' => $presentDays,
            'attendance_rate' => $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0,
        ];
    }
}
