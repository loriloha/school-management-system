<?php

namespace App\Http\Controllers\School\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Classes;
use App\Models\Subject;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class AssignmentController extends Controller
{
    public function index()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignments = Assignment::where('teacher_id', $teacherId)
            ->with(['class' => function ($query) {
                $query->select('id', 'name', 'section');
            }, 'subject' => function ($query) {
                $query->select('id', 'name');
            }])
            ->withCount([
                'submissions',
                'submissions as graded_count' => function ($query) {
                    $query->whereNotNull('grade');
                }
            ])
            ->orderBy('due_date', 'desc')
            ->paginate(10);

        return Inertia::render('School/Teacher/Assignments/Index', [
            'assignments' => $assignments,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'instructions' => 'nullable|string',
            'class_id' => 'required|exists:classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'due_date' => 'required|date',
            'total_marks' => 'required|numeric|min:0',
            'attachments' => 'nullable|array',
        ]);

        $teacher = auth()->user();

        Assignment::create([
            'title' => $request->title,
            'description' => $request->description,
            'instructions' => $request->instructions,
            'class_id' => $request->class_id,
            'subject_id' => $request->subject_id,
            'teacher_id' => $teacher->teacher->id,
            'due_date' => $request->due_date,
            'total_marks' => $request->total_marks,
            'attachments' => $request->attachments,
            'status' => 'published',
        ]);

        return redirect()->route('teacher.assignments.index')
            ->with('success', 'Assignment created successfully.');
    }

    public function create()
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $classes = Classes::whereHas('teachers', function ($query) use ($teacherId) {
            $query->where('teacher_id', $teacherId);
        })
            ->with('subjects')
            ->get();

        return Inertia::render('School/Teacher/Assignments/Create', [
            'classes' => $classes,
        ]);
    }
    public function show($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignment = Assignment::where('id', $id)
            ->where('teacher_id', $teacherId)
            ->with([
                'class' => function ($query) {
                    $query->select('id', 'name', 'section')->withCount('students');
                },
                'subject' => function ($query) {
                    $query->select('id', 'name');
                },
                'submissions' => function ($query) {
                    $query->latest()->limit(5)->with(['student.user']);
                }
            ])
            ->withCount([
                'submissions',
                'submissions as graded_count' => function ($query) {
                    $query->whereNotNull('grade');
                },
                'submissions as pending_grading_count' => function ($query) {
                    $query->whereNull('grade');
                }
            ])
            ->firstOrFail();

        $assignment->total_students = $assignment->class->students_count ?? 0;

        return Inertia::render('School/Teacher/Assignments/Show', [
            'assignment' => $assignment,
        ]);
    }

    public function edit($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignment = Assignment::where('id', $id)
            ->where('teacher_id', $teacherId)
            ->with(['class' => function ($query) {
                $query->withCount('students');
            }])
            ->withCount(['submissions', 'submissions as graded_count' => function ($query) {
                $query->whereNotNull('grade');
            }])
            ->firstOrFail();

        $classes = Classes::whereHas('teachers', function ($query) use ($teacherId) {
            $query->where('teacher_id', $teacherId);
        })
            ->with('subjects')
            ->get();

        return Inertia::render('School/Teacher/Assignments/Edit', [
            'assignment' => $assignment,
            'classes' => $classes,
        ]);
    }

    public function update(Request $request, $id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignment = Assignment::where('id', $id)
            ->where('teacher_id', $teacherId)
            ->firstOrFail();

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'instructions' => 'nullable|string',
            'class_id' => 'required|exists:classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'due_date' => 'required|date',
            'total_marks' => 'required|numeric|min:0',
            'status' => 'required|in:draft,published,closed',
            'attachments' => 'nullable|array',
        ]);

        $assignment->update($request->all());

        return redirect()->route('teacher.assignments.index')
            ->with('success', 'Assignment updated successfully.');
    }

    public function destroy($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignment = Assignment::where('id', $id)
            ->where('teacher_id', $teacherId)
            ->firstOrFail();

        $assignment->delete();

        return redirect()->route('teacher.assignments.index')
            ->with('success', 'Assignment deleted successfully.');
    }

    public function submissions($id)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $assignment = Assignment::where('id', $id)
            ->where('teacher_id', $teacherId)
            ->with([
                'class' => function ($query) {
                    $query->select('id', 'name', 'section')->withCount('students');
                },
                'subject' => function ($query) {
                    $query->select('id', 'name');
                },
                'submissions.student.user',
                'submissions' => function ($query) {
                    $query->orderBy('submitted_at', 'desc');
                }
            ])
            ->withCount([
                'submissions',
                'submissions as graded_count' => function ($query) {
                    $query->whereNotNull('grade');
                },
                'submissions as pending_grading_count' => function ($query) {
                    $query->whereNull('grade');
                }
            ])
            ->firstOrFail();

        $assignment->total_students = $assignment->class->students_count ?? 0;

        return Inertia::render('School/Teacher/Assignments/Submissions', [
            'assignment' => $assignment,
        ]);
    }

    public function downloadAttachment($assignment, $submission, $attachmentIndex)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $submission = AssignmentSubmission::where('id', $submission)
            ->whereHas('assignment', function ($query) use ($teacherId, $assignment) {
                $query->where('teacher_id', $teacherId)
                    ->where('id', $assignment); // Verify the assignment ID matches
            })
            ->firstOrFail();

        $attachments = $submission->attachments ?? [];

        if (!isset($attachments[$attachmentIndex])) {
            abort(404, 'Attachment not found.');
        }

        $attachment = $attachments[$attachmentIndex];

        // Handle both string and array attachments
        if (is_string($attachment)) {
            $filePath = $attachment;
            $fileName = basename($filePath);
        } else {
            $filePath = $attachment['path'] ?? $attachment['url'] ?? null;
            $fileName = $attachment['original_name'] ?? $attachment['name'] ?? basename($filePath) ?? 'attachment';
        }

        if (!$filePath || !Storage::disk('public')->exists($filePath)) {
            abort(404, 'File not found.');
        }

        return Storage::disk('public')->download($filePath, $fileName);
    }

    public function submissionDetail($id, $submissionId)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $submission = AssignmentSubmission::where('id', $submissionId)
            ->whereHas('assignment', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with(['student.user', 'assignment.class', 'assignment.subject'])
            ->firstOrFail();

        // Process attachments for frontend
        $processedAttachments = [];
        if ($submission->attachments && is_array($submission->attachments)) {
            foreach ($submission->attachments as $index => $attachment) {
                if (is_string($attachment)) {
                    // Handle string file paths
                    $fileName = basename($attachment);
                    $filePath = $attachment;

                    $processedAttachments[] = [
                        'name' => $fileName,
                        'original_name' => $fileName,
                        'path' => $filePath,
                        'size' => Storage::disk('public')->exists($filePath) ? Storage::disk('public')->size($filePath) : 0,
                        'url' => Storage::disk('public')->url($filePath),
                        'download_url' => route('teacher.assignments.submissions.download', [
                            'assignment' => $id, // Add assignment ID
                            'submission' => $submissionId,
                            'attachmentIndex' => $index
                        ])
                    ];
                } elseif (is_array($attachment)) {
                    // Handle already processed attachments or array data
                    $fileName = $attachment['name'] ?? $attachment['original_name'] ?? basename($attachment['path'] ?? 'attachment_' . ($index + 1));

                    $processedAttachments[] = array_merge($attachment, [
                        'name' => $fileName,
                        'original_name' => $fileName,
                        'download_url' => route('teacher.assignments.submissions.download', [
                            'assignment' => $id, // Add assignment ID
                            'submission' => $submissionId,
                            'attachmentIndex' => $index
                        ])
                    ]);
                }
            }
        }

        $nextSubmission = AssignmentSubmission::where('assignment_id', $id)
            ->where('id', '>', $submissionId)
            ->whereNull('grade')
            ->orderBy('id')
            ->first();

        $previousSubmission = AssignmentSubmission::where('assignment_id', $id)
            ->where('id', '<', $submissionId)
            ->orderBy('id', 'desc')
            ->first();

        return Inertia::render('School/Teacher/Assignments/SubmissionDetail', [
            'submission' => array_merge($submission->toArray(), [
                'attachments' => $processedAttachments
            ]),
            'assignment' => $submission->assignment,
            'nextSubmission' => $nextSubmission,
            'previousSubmission' => $previousSubmission,
        ]);
    }

    public function gradeSubmission(Request $request, $assignment, $submission)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $submission = AssignmentSubmission::where('id', $submission)
            ->whereHas('assignment', function ($query) use ($teacherId, $assignment) {
                $query->where('teacher_id', $teacherId)
                    ->where('id', $assignment);
            })
            ->firstOrFail();

        $request->validate([
            'grade' => 'required|numeric|min:0|max:' . $submission->assignment->total_marks,
            'feedback' => 'nullable|string',
        ]);

        $submission->update([
            'grade' => $request->grade,
            'feedback' => $request->feedback,
            'graded_at' => now(),
            'graded_by' => $teacher->teacher->id,
            'status' => 'graded',
        ]);

        return redirect()->back()->with('success', 'Submission graded successfully.');
    }

    public function getSubjectsByClass($classId)
    {
        $teacher = auth()->user();
        $teacherId = $teacher->teacher->id;

        $class = Classes::where('id', $classId)
            ->whereHas('teachers', function ($query) use ($teacherId) {
                $query->where('teacher_id', $teacherId);
            })
            ->with('subjects')
            ->firstOrFail();

        return response()->json([
            'subjects' => $class->subjects
        ]);
    }
}
