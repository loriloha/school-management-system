<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianAssignmentController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class'])
            ->get()
            ->map(function ($child) {
                $pendingCount = $this->getPendingAssignmentsCount($child);
                $submittedCount = $this->getSubmittedAssignmentsCount($child);
                $gradedCount = $this->getGradedAssignmentsCount($child);

                return [
                    'id' => $child->id,
                    'name' => $child->user->first_name . ' ' . $child->user->last_name,
                    'class' => $child->class ? $child->class->name . ($child->class->section ? ' - ' . $child->class->section : '') : 'No Class',
                    'grade_level' => $child->grade_level,
                    'pending_count' => $pendingCount,
                    'submitted_count' => $submittedCount,
                    'graded_count' => $gradedCount,
                    // Include user data explicitly
                    'user' => [
                        'id' => $child->user->id,
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                        'email' => $child->user->email,
                        'profile_img' => $child->user->profile_img,
                    ],
                ];
            });

        // Get pending assignments for all children
        $pendingAssignments = collect();
        foreach ($children as $child) {
            $assignments = $this->getPendingAssignments($child);
            $pendingAssignments = $pendingAssignments->merge($assignments);
        }

        return inertia('School/Guardian/Assignments/Index', [
            'children' => $children,
            'pendingAssignments' => $pendingAssignments,
        ]);
    }

    public function studentAssignments($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        $assignments = $this->getPendingAssignments($child, true);

        return inertia('School/Guardian/Assignments/Student', [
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
            'assignments' => $assignments,
        ]);
    }

    private function getPendingAssignments($student, $includeAll = false)
    {
        if (!$student['class']) {
            return collect();
        }

        // Since we're working with array data now, we need to query differently
        $studentModel = \App\Models\Student::find($student['id']);
        if (!$studentModel || !$studentModel->class_id) {
            return collect();
        }

        $query = Assignment::with(['subject', 'teacher.user', 'class'])
            ->where('class_id', $studentModel->class_id)
            ->where('status', 'published');

        if (!$includeAll) {
            $query->where('due_date', '>=', now())
                ->limit(10);
        }

        $assignments = $query->get()
            ->map(function ($assignment) use ($studentModel, $student) {
                $submission = AssignmentSubmission::where('assignment_id', $assignment->id)
                    ->where('student_id', $studentModel->id)
                    ->first();

                return [
                    'id' => $assignment->id,
                    'title' => $assignment->title,
                    'subject' => $assignment->subject->name,
                    'due_date' => $assignment->due_date->format('M j, Y g:i A'),
                    'teacher' => $assignment->teacher->user->first_name . ' ' . $assignment->teacher->user->last_name,
                    'total_marks' => $assignment->total_marks,
                    'is_submitted' => !is_null($submission),
                    'submission_status' => $submission ? $submission->status : 'not_submitted',
                    'grade' => $submission ? $submission->grade : null,
                    'submitted_at' => $submission ? $submission->submitted_at : null,
                    'student_name' => $student['user']['first_name'] . ' ' . $student['user']['last_name'],
                    'student_id' => $student['id'], // Make sure student_id is included
                    'class_name' => $student['class'],
                ];
            });

        return $assignments;
    }

    private function getPendingAssignmentsCount($student)
    {
        if (!$student['class']) {
            return 0;
        }

        $studentModel = \App\Models\Student::find($student['id']);
        if (!$studentModel || !$studentModel->class_id) {
            return 0;
        }

        return Assignment::where('class_id', $studentModel->class_id)
            ->where('due_date', '>=', now())
            ->where('status', 'published')
            ->count();
    }

    private function getSubmittedAssignmentsCount($student)
    {
        if (!$student['class']) {
            return 0;
        }

        $studentModel = \App\Models\Student::find($student['id']);
        if (!$studentModel) {
            return 0;
        }

        return AssignmentSubmission::where('student_id', $studentModel->id)
            ->count();
    }

    private function getGradedAssignmentsCount($student)
    {
        if (!$student['class']) {
            return 0;
        }

        $studentModel = \App\Models\Student::find($student['id']);
        if (!$studentModel) {
            return 0;
        }

        return AssignmentSubmission::where('student_id', $studentModel->id)
            ->whereNotNull('grade')
            ->count();
    }
}
