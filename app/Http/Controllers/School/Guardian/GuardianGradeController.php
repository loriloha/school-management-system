<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use App\Models\AssignmentSubmission;
use App\Models\Grade;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GuardianGradeController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $children = $guardian->students()
            ->with(['user', 'class'])
            ->get()
            ->map(function ($child) {
                $recentGrades = $this->getRecentGrades($child);
                $subjectAverages = $this->getSubjectAverages($child);

                return [
                    'id' => $child->id,
                    'name' => $child->user->first_name . ' ' . $child->user->last_name,
                    'class' => $child->class ? $child->class->name . ($child->class->section ? ' - ' . $child->class->section : '') : 'No Class',
                    'grade_level' => $child->grade_level,
                    'recent_grades' => $recentGrades,
                    'subject_averages' => $subjectAverages,
                    'overall_average' => $this->calculateOverallAverage($subjectAverages),
                    // Include user data explicitly
                    'user' => [
                        'id' => $child->user->id,
                        'first_name' => $child->user->first_name,
                        'last_name' => $child->user->last_name,
                        'email' => $child->user->email,
                         'profile_img' => $child->user->profile_img,
                    ],
                    // Include recent exam grades for the frontend
                    'grades' => $this->getRecentExamGrades($child, 4),
                ];
            });

        return inertia('School/Guardian/Grades/Index', [
            'children' => $children,
        ]);
    }

    public function studentGrades($studentId)
    {
        $user = Auth::user();
        $guardian = $user->guardian;

        $child = $guardian->students()
            ->with(['user', 'class'])
            ->findOrFail($studentId);

        // Get exam grades with pagination - ensure subject relationship is loaded
        $grades = Grade::with(['subject', 'exam'])
            ->where('student_id', $child->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->through(function ($grade) {
                return [
                    'id' => $grade->id,
                    'exam' => $grade->exam ? [
                        'name' => $grade->exam->name,
                        'date' => $grade->exam->date->format('M j, Y'),
                    ] : ['name' => 'Unknown Exam', 'date' => 'N/A'],
                    'subject' => $grade->subject ? [
                        'name' => $grade->subject->name,
                    ] : ['name' => 'Unknown Subject'],
                    'mark' => $grade->mark,
                    'total_marks' => $this->calculateTotalMarksForGrade($grade),
                    'percentage' => $this->calculatePercentage($grade->mark, $this->calculateTotalMarksForGrade($grade)),
                    'grade_letter' => $grade->grade_letter,
                    'comment' => $grade->comment,
                    'date' => $grade->exam ? $grade->exam->date->format('M j, Y') : 'N/A',
                    'type' => 'exam',
                ];
            });

        // Get assignment grades - ensure subject relationship is loaded
        $assignmentGrades = AssignmentSubmission::with(['assignment.subject'])
            ->where('student_id', $child->id)
            ->whereNotNull('grade')
            ->orderBy('graded_at', 'desc')
            ->get()
            ->map(function ($submission) {
                return [
                    'id' => 'assignment_' . $submission->id,
                    'type' => 'assignment',
                    'name' => $submission->assignment->title,
                    'subject' => $submission->assignment->subject ? [
                        'name' => $submission->assignment->subject->name,
                    ] : ['name' => 'Unknown Subject'],
                    'mark' => $submission->grade,
                    'total_marks' => $submission->assignment->total_marks,
                    'percentage' => $this->calculatePercentage($submission->grade, $submission->assignment->total_marks),
                    'grade_letter' => $this->calculateGradeLetter($submission->grade, $submission->assignment->total_marks),
                    'date' => $submission->graded_at ? $submission->graded_at->format('M j, Y') : 'N/A',
                    'feedback' => $submission->feedback,
                ];
            });

        $subjectAverages = $this->getSubjectAverages($child, true);
        $overallAverage = $this->calculateOverallAverage($subjectAverages);

        return inertia('School/Guardian/Grades/Student', [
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
            'grades' => $grades,
            'assignmentGrades' => $assignmentGrades,
            'subjectAverages' => $subjectAverages,
            'overallAverage' => $overallAverage,
        ]);
    }

    private function getRecentExamGrades($student, $limit = 4)
    {
        return Grade::with(['subject', 'exam'])
            ->where('student_id', $student->id)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($grade) {
                return [
                    'id' => $grade->id,
                    'subject' => $grade->subject ? [
                        'name' => $grade->subject->name,
                    ] : ['name' => 'Unknown Subject'],
                    'exam' => $grade->exam ? [
                        'name' => $grade->exam->name,
                    ] : ['name' => 'Unknown Exam'],
                    'mark' => $grade->mark,
                    'grade_letter' => $grade->grade_letter,
                    'comment' => $grade->comment,
                    'date' => $grade->created_at->format('M j, Y'),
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
                    'name' => $grade->exam ? $grade->exam->name : 'Unknown Exam',
                    'subject' => $grade->subject ? $grade->subject->name : 'Unknown Subject',
                    'mark' => $grade->mark,
                    'total_marks' => $this->calculateTotalMarksForGrade($grade),
                    'percentage' => $this->calculatePercentage($grade->mark, $this->calculateTotalMarksForGrade($grade)),
                    'grade_letter' => $grade->grade_letter,
                    'date' => $grade->exam ? $grade->exam->date->format('M j, Y') : 'N/A',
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
                    'subject' => $submission->assignment->subject ? $submission->assignment->subject->name : 'Unknown Subject',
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
        usort($allGrades, function ($a, $b) {
            return strtotime($b['date']) - strtotime($a['date']);
        });

        // Take the limit and convert back to collection
        return collect(array_slice($allGrades, 0, $limit));
    }

    private function getSubjectAverages($student, $includeDetails = false)
    {
        $subjectData = [];

        // Process exam grades
        $examGrades = Grade::with('subject')
            ->where('student_id', $student->id)
            ->get();

        foreach ($examGrades as $grade) {
            $subjectId = $grade->subject_id;
            $subjectName = $grade->subject ? $grade->subject->name : 'Unknown Subject';

            if (!isset($subjectData[$subjectId])) {
                $subjectData[$subjectId] = [
                    'id' => $subjectId,
                    'name' => $subjectName,
                    'total_marks' => 0,
                    'count' => 0,
                    'grades' => [],
                ];
            }

            $totalMarks = $this->calculateTotalMarksForGrade($grade);
            $percentage = $totalMarks > 0 ? ($grade->mark / $totalMarks) * 100 : 0;
            $subjectData[$subjectId]['total_marks'] += $percentage;
            $subjectData[$subjectId]['count']++;
            $subjectData[$subjectId]['grades'][] = [
                'type' => 'exam',
                'mark' => $grade->mark,
                'total_marks' => $totalMarks,
                'percentage' => $percentage,
                'grade_letter' => $grade->grade_letter,
            ];
        }

        // Process assignment grades
        $assignmentGrades = AssignmentSubmission::with(['assignment.subject'])
            ->where('student_id', $student->id)
            ->whereNotNull('grade')
            ->get();

        foreach ($assignmentGrades as $submission) {
            $subjectId = $submission->assignment->subject_id;
            $subjectName = $submission->assignment->subject ? $submission->assignment->subject->name : 'Unknown Subject';

            if (!isset($subjectData[$subjectId])) {
                $subjectData[$subjectId] = [
                    'id' => $subjectId,
                    'name' => $subjectName,
                    'total_marks' => 0,
                    'count' => 0,
                    'grades' => [],
                ];
            }

            $percentage = $submission->assignment->total_marks > 0 ? ($submission->grade / $submission->assignment->total_marks) * 100 : 0;
            $subjectData[$subjectId]['total_marks'] += $percentage;
            $subjectData[$subjectId]['count']++;
            $subjectData[$subjectId]['grades'][] = [
                'type' => 'assignment',
                'mark' => $submission->grade,
                'total_marks' => $submission->assignment->total_marks,
                'percentage' => $percentage,
                'grade_letter' => $this->calculateGradeLetter($submission->grade, $submission->assignment->total_marks),
            ];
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
                'grade_letter' => $this->calculateGradeLetter($average, 100), // Since average is already percentage
                'grades' => $includeDetails ? $subject['grades'] : [],
            ];
        }

        return $averages;
    }

    private function calculateOverallAverage($subjectAverages)
    {
        if (empty($subjectAverages)) {
            return 0;
        }

        $total = collect($subjectAverages)->sum('average');
        return round($total / count($subjectAverages), 2);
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
        // This is a placeholder - you might need to adjust based on your grading system
        // You could store total_marks in the grades table or calculate based on subject/exam
        return 100; // Default to 100 if not specified
    }
}
