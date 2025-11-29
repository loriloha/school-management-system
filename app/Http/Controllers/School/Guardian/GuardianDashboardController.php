<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\Attendance;
use App\Models\CommunicationLog;
use App\Models\Payment;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianDashboardController extends Controller
{
  public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        // Get children with their basic info
        $children = $guardian->students()->with(['user', 'class'])->get();

        // Calculate stats
        $stats = [
            'total_children' => $children->count(),
            'children_with_pending_assignments' => $this->getChildrenWithPendingAssignmentsCount($children),
            'children_with_attendance_issues' => $this->getChildrenWithAttendanceIssuesCount($children),
            'upcoming_payments' => $this->getUpcomingPaymentsCount($children),
            'unread_messages' => $this->getUnreadMessagesCount($user),
        ];

        // Get today's schedules for all children
        $todaysSchedules = $this->getTodaysSchedules($children);

        // Get pending assignments for all children
        $pendingAssignments = $this->getPendingAssignments($children);

        return inertia('School/Guardian/Dashboard', [
            'stats' => $stats,
            'children' => $children,
            'todaysSchedules' => $todaysSchedules,
            'pendingAssignments' => $pendingAssignments,
        ]);
    }

    private function getChildrenWithPendingAssignmentsCount($children)
    {
        $count = 0;
        foreach ($children as $child) {
            if ($this->getPendingAssignmentsCount($child) > 0) {
                $count++;
            }
        }
        return $count;
    }

    private function getChildrenWithAttendanceIssuesCount($children)
    {
        $count = 0;
        foreach ($children as $child) {
            $attendanceRate = $this->getAttendanceRate($child);
            if ($attendanceRate < 75) { // Consider below 75% as attendance issue
                $count++;
            }
        }
        return $count;
    }

    private function getUpcomingPaymentsCount($children)
    {
        $count = 0;
        foreach ($children as $child) {
            $upcomingPayments = Payment::where('student_id', $child->id)
                ->where('status', 'pending')
                ->where('due_date', '>=', now())
                ->count();
            $count += $upcomingPayments;
        }
        return $count;
    }

    private function getUnreadMessagesCount($user)
    {
        return CommunicationLog::where('receiver_id', $user->id)
            ->where('status', 'sent') // Assuming 'sent' means unread
            ->count();
    }

    private function getTodaysSchedules($children)
    {
        $schedules = collect();
        $dayOfWeek = strtolower(now()->englishDayOfWeek);

        foreach ($children as $child) {
            if ($child->class) {
                $classSchedules = Timetable::with(['subject', 'teacher.user', 'period'])
                    ->where('class_id', $child->class_id)
                    ->where('day', $dayOfWeek)
                    ->where('is_active', true)
                    ->orderBy('period_id')
                    ->get()
                    ->map(function ($timetable) use ($child) {
                        return [
                            'id' => $timetable->id,
                            'subject' => $timetable->subject->name,
                            'teacher' => $timetable->teacher->user->first_name . ' ' . $timetable->teacher->user->last_name,
                            'start_time' => $timetable->period->start_time,
                            'end_time' => $timetable->period->end_time,
                            'room' => $timetable->room,
                            'student_name' => $child->user->first_name . ' ' . $child->user->last_name,
                            'class_name' => $child->class->name,
                            'period_name' => $timetable->period->name ?? 'Period ' . $timetable->period->period_number,
                        ];
                    });

                $schedules = $schedules->merge($classSchedules);
            }
        }

        return $schedules;
    }

    private function getPendingAssignments($children)
    {
        $assignments = collect();

        foreach ($children as $child) {
            if ($child->class) {
                $childAssignments = Assignment::with(['subject', 'teacher.user'])
                    ->where('class_id', $child->class_id)
                    ->where('due_date', '>=', now())
                    ->where('status', 'published')
                    ->orderBy('due_date')
                    ->limit(3)
                    ->get()
                    ->map(function ($assignment) use ($child) {
                        return [
                            'id' => $assignment->id,
                            'title' => $assignment->title,
                            'subject' => $assignment->subject->name,
                            'due_date' => $assignment->due_date->format('M j, Y g:i A'),
                            'teacher' => $assignment->teacher->user->first_name . ' ' . $assignment->teacher->user->last_name,
                            'student_name' => $child->user->first_name . ' ' . $child->user->last_name,
                            'class_name' => $child->class->name,
                            'total_marks' => $assignment->total_marks,
                        ];
                    });

                $assignments = $assignments->merge($childAssignments);
            }
        }

        return $assignments->sortBy('due_date')->take(5);
    }

    private function getPendingAssignmentsCount($student)
    {
        if (!$student->class_id) {
            return 0;
        }

        return Assignment::where('class_id', $student->class_id)
            ->where('due_date', '>=', now())
            ->where('status', 'published')
            ->count();
    }

    private function getAttendanceRate($student)
    {
        $startOfMonth = now()->startOfMonth();
        $today = now();

        $attendances = Attendance::where('student_id', $student->id)
            ->whereBetween('date', [$startOfMonth, $today])
            ->get();

        $totalDays = $attendances->count();
        $presentDays = $attendances->where('status', 'present')->count();

        return $totalDays > 0 ? round(($presentDays / $totalDays) * 100) : 0;
    }
}
