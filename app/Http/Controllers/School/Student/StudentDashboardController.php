<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Student;
use App\Models\Attendance;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Timetable;

class StudentDashboardController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;
        $class = $student->class;

        // Initialize default values if no class is assigned
        $todaysClasses = [];
        $pendingAssignments = [];
        $stats = [
            'student_name' => Auth::user()->first_name . ' ' . Auth::user()->last_name,
            'class_name' => 'No Class Assigned',
            'total_subjects' => 0,
            'pending_assignments' => 0,
            'attendance_rate' => 0,
            'present_days' => 0,
            'total_days' => 0,
        ];

        if ($class) {
            // Get today's classes
            $today = now()->format('Y-m-d');
            $dayOfWeek = strtolower(now()->englishDayOfWeek);

            $todaysClasses = Timetable::with(['subject', 'teacher.user', 'period'])
                ->where('class_id', $class->id)
                ->where('day', $dayOfWeek)
                ->where('is_active', true)
                ->orderBy('period_id')
                ->get()
                ->map(function ($timetable) {
                    $status = $this->getClassStatus($timetable);
                    return [
                        'id' => $timetable->id,
                        'subject' => $timetable->subject->name,
                        'teacher' => $timetable->teacher->user->first_name . ' ' . $timetable->teacher->user->last_name,
                        'start_time' => $timetable->period->start_time,
                        'end_time' => $timetable->period->end_time,
                        'room' => $timetable->room,
                        'status' => $status,
                    ];
                });

            // Get pending assignments
            $pendingAssignments = Assignment::with(['subject', 'teacher.user'])
                ->where('class_id', $class->id)
                ->where('due_date', '>=', now())
                ->where('status', 'published')
                ->orderBy('due_date')
                ->limit(5)
                ->get()
                ->map(function ($assignment) use ($student) {
                    $submission = AssignmentSubmission::where('assignment_id', $assignment->id)
                        ->where('student_id', $student->id)
                        ->first();

                    return [
                        'id' => $assignment->id,
                        'title' => $assignment->title,
                        'subject' => $assignment->subject->name,
                        'due_date' => $assignment->due_date->format('M j, Y g:i A'),
                        'teacher' => $assignment->teacher->user->first_name . ' ' . $assignment->teacher->user->last_name,
                        'is_submitted' => !is_null($submission),
                        'submission_status' => $submission ? $submission->status : 'not_submitted',
                        'grade' => $submission ? $submission->grade : null,
                    ];
                });

            // Get attendance stats
            $attendanceStats = $this->getAttendanceStats($student);

            $stats = [
                'student_name' => Auth::user()->first_name . ' ' . Auth::user()->last_name,
                'class_name' => $class->name . ($class->section ? ' - ' . $class->section : ''),
                'total_subjects' => $class->subjects->count(),
                'pending_assignments' => Assignment::where('class_id', $class->id)
                    ->where('due_date', '>=', now())
                    ->where('status', 'published')
                    ->count(),
                'attendance_rate' => $attendanceStats['attendance_rate'],
                'present_days' => $attendanceStats['present_days'],
                'total_days' => $attendanceStats['total_days'],
            ];
        }

        return inertia('School/Student/Dashboard', [
            'stats' => $stats,
            'todaysClasses' => $todaysClasses,
            'pendingAssignments' => $pendingAssignments,
        ]);
    }

    private function getClassStatus($timetable)
    {
        $currentTime = now()->format('H:i:s');
        $startTime = $timetable->period->start_time;
        $endTime = $timetable->period->end_time;

        if ($currentTime < $startTime) {
            return 'upcoming';
        } elseif ($currentTime >= $startTime && $currentTime <= $endTime) {
            return 'ongoing';
        } else {
            return 'completed';
        }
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

        $attendanceRate = $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0;

        return [
            'attendance_rate' => $attendanceRate,
            'present_days' => $presentDays,
            'total_days' => $totalDays,
        ];
    }
}
