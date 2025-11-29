<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Grade;
use App\Models\Exam;
use App\Models\AssignmentSubmission;

class StudentGradeController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;

        // Get exam grades
        $examGrades = Grade::with(['subject', 'exam'])
            ->where('student_id', $student->id)
            ->get()
            ->groupBy('exam_id');

        $exams = Exam::whereIn('id', $examGrades->keys())
            ->orderBy('date', 'desc')
            ->get();

        // Get assignment grades
        $assignmentGrades = AssignmentSubmission::with(['assignment.subject', 'assignment.class'])
            ->where('student_id', $student->id)
            ->whereNotNull('grade')
            ->get()
            ->map(function ($submission) {
                return [
                    'id' => 'assignment_' . $submission->id,
                    'type' => 'assignment',
                    'name' => $submission->assignment->title,
                    'date' => $submission->graded_at,
                    'subject' => $submission->assignment->subject,
                    'mark' => $submission->grade,
                    'grade_letter' => $this->calculateGradeLetter($submission->grade, $submission->assignment->total_marks),
                    'total_marks' => $submission->assignment->total_marks,
                    'percentage' => $this->calculatePercentage($submission->grade, $submission->assignment->total_marks),
                ];
            });

        // Calculate subject averages including assignments
        $subjectAverages = $this->calculateSubjectAverages($examGrades, $assignmentGrades);

        return inertia('School/Student/Grades/Index', [
            'grades' => $examGrades,
            'assignmentGrades' => $assignmentGrades,
            'exams' => $exams,
            'subjectAverages' => $subjectAverages,
        ]);
    }

    private function calculateGradeLetter($grade, $totalMarks)
    {
        if ($totalMarks <= 0) return 'N/A';

        $percentage = ($grade / $totalMarks) * 100;

        if ($percentage >= 90) return 'A';
        if ($percentage >= 80) return 'B';
        if ($percentage >= 70) return 'C';
        if ($percentage >= 60) return 'D';
        return 'F';
    }

    private function calculatePercentage($grade, $totalMarks)
    {
        return $totalMarks > 0 ? round(($grade / $totalMarks) * 100, 1) : 0;
    }

    private function calculateSubjectAverages($examGrades, $assignmentGrades)
    {
        $subjectData = [];

        // Process exam grades
        foreach ($examGrades as $examGroup) {
            foreach ($examGroup as $grade) {
                $subjectId = $grade->subject_id;
                $subjectName = $grade->subject->name;

                if (!isset($subjectData[$subjectId])) {
                    $subjectData[$subjectId] = [
                        'id' => $subjectId,
                        'name' => $subjectName,
                        'total_marks' => 0,
                        'count' => 0,
                        'grades' => [],
                    ];
                }

                $subjectData[$subjectId]['total_marks'] += $grade->mark;
                $subjectData[$subjectId]['count']++;
                $subjectData[$subjectId]['grades'][] = $grade->mark;
            }
        }

        // Process assignment grades
        foreach ($assignmentGrades as $assignment) {
            // Check if assignment has subject data
            if (!isset($assignment['subject']) || !$assignment['subject']) {
                continue;
            }

            $subjectId = $assignment['subject']->id;
            $subjectName = $assignment['subject']->name;

            if (!isset($subjectData[$subjectId])) {
                $subjectData[$subjectId] = [
                    'id' => $subjectId,
                    'name' => $subjectName,
                    'total_marks' => 0,
                    'count' => 0,
                    'grades' => [],
                ];
            }

            // Use percentage for assignment grades to normalize with exam grades
            $subjectData[$subjectId]['total_marks'] += $assignment['percentage'];
            $subjectData[$subjectId]['count']++;
            $subjectData[$subjectId]['grades'][] = $assignment['percentage'];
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
                'grades' => $subject['grades'],
            ];
        }

        return $averages;
    }

    public function bySubject($subjectId)
    {
        $student = Auth::user()->student;

        $grades = Grade::with(['exam'])
            ->where('student_id', $student->id)
            ->where('subject_id', $subjectId)
            ->orderBy('exam_id')
            ->get();

        $subject = \App\Models\Subject::findOrFail($subjectId);

        return inertia('School/Student/Grades/BySubject', [
            'grades' => $grades,
            'subject' => $subject,
        ]);
    }
}
