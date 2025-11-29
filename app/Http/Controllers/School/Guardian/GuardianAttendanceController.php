<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianAttendanceController extends Controller
{
 public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class']) // Make sure user relationship is loaded
            ->get()
            ->map(function ($child) {
                $stats = $this->getAttendanceStats($child);
                $recentAttendance = $this->getRecentAttendance($child, 7);

                return [
                    'id' => $child->id,
                    'name' => $child->user->first_name . ' ' . $child->user->last_name,
                    'class' => $child->class ? $child->class->name . ($child->class->section ? ' - ' . $child->class->section : '') : 'No Class',
                    'attendance_rate' => $stats['attendance_rate'],
                    'present_days' => $stats['present_days'],
                    'total_days' => $stats['total_days'],
                    'absent_days' => $stats['absent_days'],
                    'late_days' => $stats['late_days'],
                    'recent_attendance' => $recentAttendance,
                    // Include user data explicitly
                    'user' => [
                        'id' => $child->user->id,
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                        'email' => $child->user->email,
                         'profile_img' => $child->user->profile_img,
                    ],
                    // Include today's attendance for the frontend
                    'today_attendance' => $this->getTodayAttendance($child),
                ];
            });

        return inertia('School/Guardian/Attendance/Index', [
            'children' => $children,
        ]);
    }

    public function studentAttendance($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        $attendance = $child->attendances()
            ->with(['class', 'recordedBy'])
            ->where('date', '>=', now()->subDays(30))
            ->orderBy('date', 'desc')
            ->get()
            ->map(function ($record) {
                return [
                    'id' => $record->id,
                    'date' => $record->date->format('Y-m-d'),
                    'status' => $record->status,
                    'class_name' => $record->class ? $record->class->name : 'N/A',
                    'remarks' => $record->remarks,
                    'recorded_by_name' => $record->recordedBy ? $record->recordedBy->first_name . ' ' . $record->recordedBy->last_name : 'System',
                ];
            });

        $stats = $this->getAttendanceStats($child);

        return inertia('School/Guardian/Attendance/Student', [
            'child' => [
                'id' => $child->id,
                'admission_number' => $child->admission_number,
                'grade_level' => $child->grade_level,
                'user' => [
                    'id' => $child->user->id,
                    'first_name' => $child->user->first_name,
                    'last_name' => $child->user->last_name,
                ],
                'class' => $child->class ? [
                    'id' => $child->class->id,
                    'name' => $child->class->name,
                    'section' => $child->class->section,
                ] : null,
            ],
            'attendance' => $attendance,
            'stats' => $stats,
        ]);
    }

    public function attendanceHistory($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        $attendance = $child->attendances()
            ->with(['class', 'recordedBy'])
            ->orderBy('date', 'desc')
            ->paginate(30)
            ->through(function ($record) {
                return [
                    'id' => $record->id,
                    'date' => $record->date->format('Y-m-d'),
                    'status' => $record->status,
                    'class_name' => $record->class ? $record->class->name : 'N/A',
                    'remarks' => $record->remarks,
                    'recorded_by_name' => $record->recordedBy ? $record->recordedBy->first_name . ' ' . $record->recordedBy->last_name : 'System',
                ];
            });

        $monthlyStats = $this->getMonthlyStats($child);

        return inertia('School/Guardian/Attendance/History', [
            'child' => [
                'id' => $child->id,
                'user' => [
                    'first_name' => $child->user->first_name,
                    'last_name' => $child->user->last_name,
                ],
                'class' => $child->class ? [
                    'name' => $child->class->name,
                    'section' => $child->class->section,
                ] : null,
            ],
            'attendance' => $attendance,
            'monthlyStats' => $monthlyStats,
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
        $excusedDays = $attendances->where('status', 'excused')->count();
        $halfDays = $attendances->where('status', 'half_day')->count();

        $attendanceRate = $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0;

        return [
            'total_days' => $totalDays,
            'present_days' => $presentDays,
            'absent_days' => $absentDays,
            'late_days' => $lateDays,
            'excused_days' => $excusedDays,
            'half_days' => $halfDays,
            'attendance_rate' => $attendanceRate,
        ];
    }

    private function getRecentAttendance($student, $days = 7)
    {
        return Attendance::where('student_id', $student->id)
            ->where('date', '>=', now()->subDays($days))
            ->orderBy('date', 'desc')
            ->get()
            ->map(function ($record) {
                return [
                    'date' => $record->date->format('Y-m-d'),
                    'status' => $record->status,
                    'day' => $record->date->format('D'),
                ];
            });
    }

    private function getTodayAttendance($student)
    {
        $attendance = Attendance::where('student_id', $student->id)
            ->where('date', today())
            ->first();

        return $attendance ? [
            'status' => $attendance->status,
            'date' => $attendance->date->format('Y-m-d')
        ] : null;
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
                'absent_days' => $attendances->where('status', 'absent')->count(),
                'attendance_rate' => $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0,
            ];
        }

        return $months;
    }
}
