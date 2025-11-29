<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Attendance;
use App\Models\Grade;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianChildrenController extends Controller
{
     public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class']) // Make sure class relationship is loaded
            ->get()
            ->map(function ($child) {
                $todayAttendance = $this->getTodayAttendance($child);
                $pendingAssignments = $this->getPendingAssignmentsCount($child);
                $attendanceStats = $this->getAttendanceStats($child);

                return [
                    'id' => $child->id,
                    'name' => $child->user->first_name . ' ' . $child->user->last_name,
                    'admission_number' => $child->admission_number,
                    'class' => $child->class ? [
                        'name' => $child->class->name,
                        'section' => $child->class->section,
                    ] : null,
                    'today_attendance' => $todayAttendance,
                    'pending_assignments' => $pendingAssignments,
                    'attendance_rate' => $attendanceStats['attendance_rate'],
                    'grade_level' => $child->grade_level,
                    'status' => $child->status,
                    'enrollment_date' => $child->enrollment_date,
                    // Include user data explicitly
                    'user' => [
                        'id' => $child->user->id,
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                        'email' => $child->user->email,
                        'phone' => $child->user->phone,
                        'profile_img' => $child->user->profile_img,
                    ],
                    // Include today's attendance for the frontend
                    'attendances' => $todayAttendance !== 'not_recorded' ? [
                        [
                            'status' => $todayAttendance,
                            'date' => today()->format('Y-m-d')
                        ]
                    ] : [],
                ];
            });

        return inertia('School/Guardian/Children/Index', [
            'children' => $children,
        ]);
    }

    public function show($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        $attendance = $child->attendances()
            ->with('class')
            ->where('date', '>=', now()->subDays(30))
            ->orderBy('date', 'desc')
            ->get()
            ->map(function ($record) {
                return [
                    'id' => $record->id,
                    'date' => $record->date->format('M j, Y'),
                    'status' => $record->status,
                    'class_name' => $record->class ? $record->class->name : 'N/A',
                    'remarks' => $record->remarks,
                ];
            });

        $attendanceStats = $this->getAttendanceStats($child);
        $pendingAssignments = $this->getPendingAssignments($child);
        $recentGrades = $this->getRecentGrades($child);
        $todaysClasses = $this->getTodaysClasses($child);
        $subjectAverages = $this->getSubjectAverages($child);

        return inertia('School/Guardian/Children/Show', [
            'child' => [
                'id' => $child->id,
                'admission_number' => $child->admission_number,
                'grade_level' => $child->grade_level,
                'status' => $child->status,
                'enrollment_date' => $child->enrollment_date,
                'birth_date' => $child->birth_date,
                'health_info' => $child->health_info,
                'emergency_contact' => $child->emergency_contact,
                'blood_group' => $child->blood_group,
                'user' => [
                    'id' => $child->user->id,
                    'first_name' => $child->user->first_name,
                    'last_name' => $child->user->last_name,
                    'email' => $child->user->email,
                    'phone' => $child->user->phone,
                    'profile_img' => $child->user->profile_img,
                ],
                'class' => $child->class ? [
                    'id' => $child->class->id,
                    'name' => $child->class->name,
                    'section' => $child->class->section,
                ] : null,
            ],
            'attendance' => $attendance,
            'attendanceStats' => $attendanceStats,
            'pendingAssignments' => $pendingAssignments,
            'recentGrades' => $recentGrades,
            'todaysClasses' => $todaysClasses,
            'subjectAverages' => $subjectAverages,
        ]);
    }

    private function getTodayAttendance($student)
    {
        $attendance = Attendance::where('student_id', $student->id)
            ->where('date', today())
            ->first();

        return $attendance ? $attendance->status : 'not_recorded';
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
            'absent_days' => $attendances->where('status', 'absent')->count(),
            'late_days' => $attendances->where('status', 'late')->count(),
        ];
    }

    private function getPendingAssignments($student)
    {
        if (!$student->class_id) {
            return [];
        }

        return Assignment::with(['subject', 'teacher.user'])
            ->where('class_id', $student->class_id)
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
    }

    private function getRecentGrades($student, $limit = 5)
    {
        $examGrades = Grade::with(['subject', 'exam'])
            ->where('student_id', $student->id)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($grade) {
                return [
                    'id' => $grade->id,
                    'type' => 'exam',
                    'name' => $grade->exam->name,
                    'subject' => [
                        'name' => $grade->subject->name,
                    ],
                    'exam' => [
                        'name' => $grade->exam->name,
                    ],
                    'mark' => $grade->mark,
                    'total_marks' => $this->calculateTotalMarksForGrade($grade),
                    'percentage' => $this->calculatePercentage($grade->mark, $this->calculateTotalMarksForGrade($grade)),
                    'grade_letter' => $grade->grade_letter,
                    'date' => $grade->exam->date->format('M j, Y'),
                ];
            });

        $assignmentGrades = AssignmentSubmission::with(['assignment.subject'])
            ->where('student_id', $student->id)
            ->whereNotNull('grade')
            ->orderBy('graded_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($submission) {
                return [
                    'id' => 'assignment_' . $submission->id,
                    'type' => 'assignment',
                    'name' => $submission->assignment->title,
                    'subject' => [
                        'name' => $submission->assignment->subject->name,
                    ],
                    'mark' => $submission->grade,
                    'total_marks' => $submission->assignment->total_marks,
                    'percentage' => $this->calculatePercentage($submission->grade, $submission->assignment->total_marks),
                    'grade_letter' => $this->calculateGradeLetter($submission->grade, $submission->assignment->total_marks),
                    'date' => $submission->graded_at ? $submission->graded_at->format('M j, Y') : 'N/A',
                ];
            });

        // Convert both to arrays and merge manually to avoid Collection issues
        $allGrades = array_merge($examGrades->toArray(), $assignmentGrades->toArray());

        // Sort by date descending
        usort($allGrades, function($a, $b) {
            return strtotime($b['date']) - strtotime($a['date']);
        });

        // Take the limit and convert back to collection
        return array_slice($allGrades, 0, $limit);
    }

    private function getTodaysClasses($student)
    {
        if (!$student->class_id) {
            return [];
        }

        $dayOfWeek = strtolower(now()->englishDayOfWeek);

        return Timetable::with(['subject', 'teacher.user', 'period'])
            ->where('class_id', $student->class_id)
            ->where('day', $dayOfWeek)
            ->where('is_active', true)
            ->orderBy('period_id')
            ->get()
            ->map(function ($timetable) {
                return [
                    'subject' => $timetable->subject->name,
                    'teacher' => $timetable->teacher->user->first_name . ' ' . $timetable->teacher->user->last_name,
                    'start_time' => $timetable->period->start_time,
                    'end_time' => $timetable->period->end_time,
                    'period_name' => $timetable->period->name ?? 'Period ' . $timetable->period->period_number,
                    'room' => $timetable->room,
                ];
            });
    }

    private function getSubjectAverages($student)
    {
        $subjectData = [];

        // Process exam grades
        $examGrades = Grade::with('subject')
            ->where('student_id', $student->id)
            ->get();

        foreach ($examGrades as $grade) {
            $subjectId = $grade->subject_id;
            $subjectName = $grade->subject->name;
            $totalMarks = $this->calculateTotalMarksForGrade($grade);

            if (!isset($subjectData[$subjectId])) {
                $subjectData[$subjectId] = [
                    'id' => $subjectId,
                    'name' => $subjectName,
                    'total_marks' => 0,
                    'count' => 0,
                ];
            }

            $percentage = $totalMarks > 0 ? ($grade->mark / $totalMarks) * 100 : 0;
            $subjectData[$subjectId]['total_marks'] += $percentage;
            $subjectData[$subjectId]['count']++;
        }

        // Process assignment grades
        $assignmentGrades = AssignmentSubmission::with(['assignment.subject'])
            ->where('student_id', $student->id)
            ->whereNotNull('grade')
            ->get();

        foreach ($assignmentGrades as $submission) {
            $subjectId = $submission->assignment->subject_id;
            $subjectName = $submission->assignment->subject->name;

            if (!isset($subjectData[$subjectId])) {
                $subjectData[$subjectId] = [
                    'id' => $subjectId,
                    'name' => $subjectName,
                    'total_marks' => 0,
                    'count' => 0,
                ];
            }

            $percentage = $submission->assignment->total_marks > 0 ? ($submission->grade / $submission->assignment->total_marks) * 100 : 0;
            $subjectData[$subjectId]['total_marks'] += $percentage;
            $subjectData[$subjectId]['count']++;
        }

        // Calculate averages
        $averages = [];
        foreach ($subjectData as $subject) {
            $average = $subject['count'] > 0
                ? round($subject['total_marks'] / $subject['count'], 2)
                : 0;

            $averages[] = [
                'id' => $subject['id'],
                'name' => $subject['name'],
                'average' => $average,
                'count' => $subject['count'],
                'grade_letter' => $this->calculateGradeLetter($average, 100),
            ];
        }

        return $averages;
    }

    private function calculateGradeLetter($mark, $totalMarks)
    {
        if ($totalMarks <= 0) return 'N/A';

        $percentage = ($mark / $totalMarks) * 100;

        if ($percentage >= 90) return 'A';
        if ($percentage >= 80) return 'B';
        if ($percentage >= 70) return 'C';
        if ($percentage >= 60) return 'D';
        return 'F';
    }

    private function calculatePercentage($mark, $totalMarks)
    {
        return $totalMarks > 0 ? round(($mark / $totalMarks) * 100, 1) : 0;
    }

    private function calculateTotalMarksForGrade($grade)
    {
        return 100; // Default to 100 if not specified
    }
}
