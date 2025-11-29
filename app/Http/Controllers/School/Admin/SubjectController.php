<?php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use App\Models\Teacher;
use Inertia\Inertia;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        $query = Subject::with(['classes', 'teachers'])
            ->where('school_id', auth()->user()->school_id);

        if ($request->has('search') && $request->search) {
            $query->where('name', 'like', "%{$request->search}%")
                  ->orWhere('code', 'like', "%{$request->search}%");
        }

        $subjects = $query->withCount(['classes', 'teachers'])->latest()->paginate(10);

        return Inertia::render('School/Admin/Academics/Index', [
            'subjects' => $subjects,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create()
    {
        $teachers = Teacher::with('user')
            ->where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user->first_name . ' ' . $teacher->user->last_name,
                    'employee_id' => $teacher->employee_id,
                ];
            });

        return Inertia::render('School/Admin/Academics/Subjects/Create', [
            'teachers' => $teachers,
            'proficiencyLevels' => [
                'beginner' => 'Beginner',
                'intermediate' => 'Intermediate',
                'advanced' => 'Advanced',
                'expert' => 'Expert',
            ],
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:subjects,code',
            'description' => 'nullable|string',
            'assigned_teachers' => 'nullable|array',
            'assigned_teachers.*.teacher_id' => 'required|exists:teachers,id',
            'assigned_teachers.*.proficiency_level' => 'required|in:beginner,intermediate,advanced,expert',
            'assigned_teachers.*.years_experience' => 'required|integer|min:0|max:50',
        ]);

        try {
            $subject = Subject::create([
                'school_id' => auth()->user()->school_id,
                'name' => $request->name,
                'code' => $request->code,
                'description' => $request->description,
            ]);

            // Attach teachers with additional data if provided
            if ($request->has('assigned_teachers') && !empty($request->assigned_teachers)) {
                $teacherData = [];
                foreach ($request->assigned_teachers as $assignedTeacher) {
                    $teacherData[$assignedTeacher['teacher_id']] = [
                        'school_id' => auth()->user()->school_id,
                        'proficiency_level' => $assignedTeacher['proficiency_level'],
                        'years_experience' => $assignedTeacher['years_experience'],
                    ];
                }
                $subject->teachers()->attach($teacherData);
            }

            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Subject created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to create subject: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function show(Subject $subject)
    {
        if ($subject->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        // Load classes with their teachers assigned to this specific subject
        $subject->load([
            'classes' => function ($query) use ($subject) {
                $query->withCount('students')
                      ->with(['classSubjectTeachers' => function ($q) use ($subject) {
                          // Load only teachers assigned to this subject in class_subject table
                          $q->wherePivot('subject_id', $subject->id)
                            ->with('user:id,first_name,last_name,email');
                      }]);
            },
            'teachers' => function ($query) {
                $query->with('user:id,first_name,last_name,email')
                      ->withPivot('proficiency_level', 'years_experience');
            }
        ]);

        // Also load counts for the statistics cards
        $subject->loadCount(['classes', 'teachers']);

        return Inertia::render('School/Admin/Academics/Subjects/Show', [
            'subject' => $subject,
        ]);
    }

    public function edit(Subject $subject)
    {
        if ($subject->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $subject->load([
            'teachers' => function ($query) {
                $query->with('user:id,first_name,last_name')
                      ->withPivot('proficiency_level', 'years_experience');
            }
        ]);

        $teachers = Teacher::with('user')
            ->where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->id,
                    'name' => $teacher->user->first_name . ' ' . $teacher->user->last_name,
                    'employee_id' => $teacher->employee_id,
                ];
            });

        return Inertia::render('School/Admin/Academics/Subjects/Edit', [
            'subject' => $subject,
            'teachers' => $teachers,
            'proficiencyLevels' => [
                'beginner' => 'Beginner',
                'intermediate' => 'Intermediate',
                'advanced' => 'Advanced',
                'expert' => 'Expert',
            ],
        ]);
    }

    public function update(Request $request, Subject $subject)
    {
        if ($subject->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:subjects,code,' . $subject->id . ',id,school_id,' . auth()->user()->school_id,
            'description' => 'nullable|string',
            'assigned_teachers' => 'nullable|array',
            'assigned_teachers.*.teacher_id' => 'required|exists:teachers,id',
            'assigned_teachers.*.proficiency_level' => 'required|in:beginner,intermediate,advanced,expert',
            'assigned_teachers.*.years_experience' => 'required|integer|min:0|max:50',
        ]);

        try {
            // Check if code is being changed and if it already exists in the same school
            if ($request->code && $request->code !== $subject->code) {
                $existingSubject = Subject::where('school_id', auth()->user()->school_id)
                    ->where('code', $request->code)
                    ->where('id', '!=', $subject->id)
                    ->first();
                
                if ($existingSubject) {
                    return redirect()->back()
                        ->with('error', 'The subject code has already been taken in your school.')
                        ->withInput();
                }
            }

            $subject->update([
                'name' => $request->name,
                'code' => $request->code,
                'description' => $request->description,
            ]);

            // Sync teachers with additional data
            if ($request->has('assigned_teachers')) {
                $teacherData = [];
                foreach ($request->assigned_teachers as $assignedTeacher) {
                    $teacherData[$assignedTeacher['teacher_id']] = [
                        'school_id' => auth()->user()->school_id,
                        'proficiency_level' => $assignedTeacher['proficiency_level'],
                        'years_experience' => $assignedTeacher['years_experience'],
                    ];
                }
                $subject->teachers()->sync($teacherData);
            } else {
                $subject->teachers()->detach();
            }

            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Subject updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to update subject: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(Subject $subject)
    {
        if ($subject->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        try {
            $subject->delete();
            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Subject deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to delete subject: ' . $e->getMessage());
        }
    }
}