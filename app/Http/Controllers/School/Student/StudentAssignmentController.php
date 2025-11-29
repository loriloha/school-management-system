<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use Illuminate\Support\Facades\Storage;

class StudentAssignmentController extends Controller
{
    public function index()
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            return inertia('School/Student/Assignments/Index', [
                'assignments' => [],
            ]);
        }

        $class = $student->class;

        $assignments = Assignment::with(['subject', 'teacher.user'])
            ->where('class_id', $class->id)
            ->where('status', 'published')
            ->orderBy('due_date')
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
                    'total_marks' => $assignment->total_marks,
                    'is_submitted' => !is_null($submission),
                    'submission_status' => $submission ? $submission->status : 'not_submitted',
                    'grade' => $submission ? $submission->grade : null,
                ];
            });

        return inertia('School/Student/Assignments/Index', [
            'assignments' => $assignments,
        ]);
    }

    public function show($assignmentId)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            abort(404, 'Assignment not found.');
        }

        $assignment = Assignment::with(['subject', 'teacher.user', 'class'])
            ->where('id', $assignmentId)
            ->where('class_id', $student->class_id)
            ->firstOrFail();

        $submission = AssignmentSubmission::where('assignment_id', $assignmentId)
            ->where('student_id', $student->id)
            ->first();

        return inertia('School/Student/Assignments/Show', [
            'assignment' => $assignment,
            'submission' => $submission,
        ]);
    }

    public function create($assignmentId)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            abort(404, 'Assignment not found.');
        }

        $assignment = Assignment::with(['subject', 'teacher.user'])
            ->where('id', $assignmentId)
            ->where('class_id', $student->class_id)
            ->firstOrFail();

        // Check if already submitted
        $existingSubmission = AssignmentSubmission::where('assignment_id', $assignmentId)
            ->where('student_id', $student->id)
            ->first();

        if ($existingSubmission) {
            return redirect()->route('student.assignments.submission', $assignmentId);
        }

        return inertia('School/Student/Assignments/Submit', [
            'assignment' => $assignment,
        ]);
    }

    public function store(Request $request, $assignmentId)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            abort(404, 'Assignment not found.');
        }

        $assignment = Assignment::where('id', $assignmentId)
            ->where('class_id', $student->class_id)
            ->firstOrFail();

        // Check if already submitted
        $existingSubmission = AssignmentSubmission::where('assignment_id', $assignmentId)
            ->where('student_id', $student->id)
            ->first();

        if ($existingSubmission) {
            return redirect()->route('student.assignments.submission', $assignmentId)
                ->with('error', 'You have already submitted this assignment.');
        }

        $validated = $request->validate([
            'submission_text' => 'nullable|string',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:10240', // 10MB max
        ]);

        $attachments = [];
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('assignment-submissions', 'public');

                // Store both path and original filename with metadata
                $attachments[] = [
                    'path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'size' => $file->getSize(),
                    'mime_type' => $file->getMimeType(),
                    'uploaded_at' => now()->toISOString()
                ];
            }
        }

        $submission = AssignmentSubmission::create([
            'assignment_id' => $assignmentId,
            'student_id' => $student->id,
            'submission_text' => $validated['submission_text'],
            'attachments' => $attachments, // Now stores array with metadata
            'submitted_at' => now(),
            'status' => 'submitted',
        ]);

        return redirect()->route('student.assignments.submission', $assignmentId)
            ->with('success', 'Assignment submitted successfully.');
    }

    public function submission($assignmentId)
    {
        $student = Auth::user()->student;

        if (!$student || !$student->class) {
            abort(404, 'Assignment not found.');
        }

        $assignment = Assignment::with(['subject', 'teacher.user'])
            ->where('id', $assignmentId)
            ->where('class_id', $student->class_id)
            ->firstOrFail();

        $submission = AssignmentSubmission::where('assignment_id', $assignmentId)
            ->where('student_id', $student->id)
            ->firstOrFail();

        // Process attachments for frontend with proper filenames
        $processedAttachments = [];
        if ($submission->attachments && is_array($submission->attachments)) {
            foreach ($submission->attachments as $index => $attachment) {
                if (is_array($attachment)) {
                    // Handle new format with metadata
                    $filePath = $attachment['path'];
                    $fileName = $attachment['original_name'] ?? basename($filePath);

                    $processedAttachments[] = [
                        'path' => $filePath,
                        'name' => $fileName,
                        'original_name' => $fileName,
                        'size' => $attachment['size'] ?? Storage::disk('public')->size($filePath),
                        'mime_type' => $attachment['mime_type'] ?? 'application/octet-stream',
                        'url' => Storage::disk('public')->url($filePath),
                        'download_url' => route('student.assignments.submission.download', [
                            'submission' => $submission->id,
                            'attachmentIndex' => $index
                        ])
                    ];
                } else {
                    // Handle old string format (backward compatibility)
                    $filePath = $attachment;
                    $fileName = basename($filePath);

                    if (Storage::disk('public')->exists($filePath)) {
                        $processedAttachments[] = [
                            'path' => $filePath,
                            'name' => $fileName,
                            'original_name' => $fileName,
                            'size' => Storage::disk('public')->size($filePath),
                            'mime_type' => 'application/octet-stream',
                            'url' => Storage::disk('public')->url($filePath),
                            'download_url' => route('student.assignments.submission.download', [
                                'submission' => $submission->id,
                                'attachmentIndex' => $index
                            ])
                        ];
                    }
                }
            }
        }

        return inertia('School/Student/Assignments/Submission', [
            'assignment' => $assignment,
            'submission' => array_merge($submission->toArray(), [
                'attachments' => $processedAttachments
            ]),
        ]);
    }

    public function downloadAttachment($submissionId, $attachmentIndex)
    {
        $student = Auth::user()->student;

        if (!$student) {
            abort(404, 'Student not found.');
        }

        $submission = AssignmentSubmission::where('id', $submissionId)
            ->where('student_id', $student->id)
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
            $filePath = $attachment['path'];
            $fileName = $attachment['original_name'] ?? basename($filePath);
        }

        if (!Storage::disk('public')->exists($filePath)) {
            abort(404, 'File not found.');
        }

        return Storage::disk('public')->download($filePath, $fileName);
    }
}
