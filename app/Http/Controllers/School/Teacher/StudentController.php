<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\AssignmentSubmission;
use App\Models\ClassSubject;
use App\Models\Grade;
use App\Models\Student;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $students = Student::whereHas('class.teachers', function ($query) use ($teacherId) {
            $query->where('teacher_id', $teacherId);
        })
            ->with(['user', 'class'])
            ->when($request->search, function ($query, $search) {
                $query->whereHas('user', function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('School/Teacher/Students/Index', [
            'students' => $students,
            'filters' => $request->only(['search']),
        ]);
    }

    public function show($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $student = Student::where('id', $id)
            ->whereHas('class.teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['user', 'class', 'attendances' => function ($query) {
                $query->whereDate('date', '>=', now()->subDays(30));
            }])
            ->firstOrFail();

        $attendanceStats = [
            'total' => $student->attendances->count(),
            'present' => $student->attendances->where('status', 'present')->count(),
            'absent' => $student->attendances->where('status', 'absent')->count(),
            'late' => $student->attendances->where('status', 'late')->count(),
        ];

        return Inertia::render('School/Teacher/Students/Show', [
            'student' => [
                'id' => $student->id,
                'name' => $student->user->first_name . ' ' . $student->user->last_name,
                'email' => $student->user->email,
                'phone' => $student->user->phone,
                'admission_number' => $student->admission_number,
                'grade_level' => $student->grade_level,
                'class' => $student->class->name . ' ' . ($student->class->section ?: ''),
                'birth_date' => $student->birth_date,
                'emergency_contact' => $student->emergency_contact,
                'attendance_stats' => $attendanceStats,
                'recent_attendance' => $student->attendances->take(10)
            ],
        ]);
    }

    public function performance($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $student = Student::where('id', $id)
            ->whereHas('class.teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['user', 'class'])
            ->firstOrFail();

        // Get all assignments submitted by this student that were graded by this teacher
        $assignmentSubmissions = AssignmentSubmission::where('student_id', $id)
            ->whereNotNull('grade')
            ->whereHas('assignment', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['assignment.subject', 'assignment.teacher.user'])
            ->get();



        // Group assignments by subject
        $subjectsWithAssignments = $assignmentSubmissions->groupBy('assignment.subject.name');

        $performance = [];

        foreach ($subjectsWithAssignments as $subjectName => $submissions) {
            // Calculate average for this subject
            $subjectAverage = $submissions->avg('grade');

            // Get teacher name from the first assignment
            $firstSubmission = $submissions->first();
            $assignmentTeacher = $firstSubmission->assignment->teacher->user;

            // Format assignments for display
            $recentAssignments = $submissions->take(6)->map(function ($submission) {
                return [
                    'title' => $submission->assignment->title,
                    'grade' => $submission->grade,
                    'due_date' => $submission->assignment->due_date,
                    'total_marks' => $submission->assignment->total_marks
                ];
            })->toArray();

            $performance[] = [
                'name' => $subjectName,
                'average' => round($subjectAverage, 1),
                'teacher' => $assignmentTeacher->first_name . ' ' . $assignmentTeacher->last_name,
                'previous_average' => round($subjectAverage * 0.9, 1), // Simulate previous term (90% of current)
                'assignments' => $recentAssignments
            ];
        }

        // Also include subjects that the teacher teaches to this class, even if no assignments yet
        $teacherSubjects = ClassSubject::where('class_id', $student->class_id)
            ->where('teacher_id', $teacherId)
            ->with(['subject'])
            ->get();

        foreach ($teacherSubjects as $classSubject) {
            $subjectName = $classSubject->subject->name;

            // Check if we already added this subject from assignments
            $existingSubject = collect($performance)->firstWhere('name', $subjectName);

            if (!$existingSubject) {
                // Add subject with zero average if no assignments yet
                $performance[] = [
                    'name' => $subjectName,
                    'average' => 0,
                    'teacher' => $teacher->first_name . ' ' . $teacher->last_name,
                    'previous_average' => 0,
                    'assignments' => []
                ];
            }
        }

        // Sort performance by subject name for consistent display
        $performance = collect($performance)->sortBy('name')->values()->all();


        return Inertia::render('School/Teacher/Students/Performance', [
            'student' => [
                'id' => $student->id,
                'name' => $student->user->first_name . ' ' . $student->user->last_name,
                'class' => $student->class->name . ' ' . ($student->class->section ?: ''),
            ],
            'performance' => $performance,
        ]);
    }
}
