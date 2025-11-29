<?php

namespace App\Http\Controllers\School\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Models\Classes;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;

class ClassController extends Controller
{
    public function index(Request $request)
    {
        $query = Classes::with([
            'homeroomTeacher.user',
            'teachers.user', // Make sure this loads the user relationship
            'subjects'
        ])
            ->where('school_id', auth()->user()->school_id);

        if ($request->has('search') && $request->search) {
            $query->where('name', 'like', "%{$request->search}%")
                ->orWhere('section', 'like', "%{$request->search}%");
        }

        $classes = $query->withCount(['students', 'subjects'])->latest()->paginate(10);

        return Inertia::render('School/Admin/Academics/Classes/Index', [
            'classes' => $classes,
            'filters' => $request->only(['search']),
        ]);
    }

    public function create()
    {
        // Get teachers with both user and teacher information
        $teachers = Teacher::with('user')
            ->where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->user_id, // Use user_id for frontend compatibility
                    'teacher_id' => $teacher->id, // Actual teacher table ID
                    'first_name' => $teacher->user->first_name,
                    'last_name' => $teacher->user->last_name,
                    'employee_id' => $teacher->employee_id
                ];
            });

        $subjects = Subject::where('school_id', auth()->user()->school_id)->get();

        $existingClasses = Classes::where('school_id', auth()->user()->school_id)
            ->get(['name', 'section', 'academic_year']);

        // Get academic years from database
        $academicYears = AcademicYear::where('school_id', auth()->user()->school_id)
            ->orderBy('start_date', 'desc')
            ->get(['id', 'year_name', 'start_date', 'end_date', 'is_current']);

        return Inertia::render('School/Admin/Academics/Classes/Create', [
            'teachers' => $teachers,
            'subjects' => $subjects,
            'existingClasses' => $existingClasses,
            'academicYears' => $academicYears, // Add academic years to the response
        ]);
    }


    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'section' => 'nullable|string|max:255',
            'academic_year_id' => 'required|exists:academic_years,id', // Changed to academic_year_id
            'capacity' => 'required|integer|min:1',
            'description' => 'nullable|string',
            'teachers' => 'nullable|array',
            'teachers.*.teacher_id' => 'required|exists:users,id',
            'teachers.*.role' => 'required|in:homeroom,assistant,subject_teacher',
            'teachers.*.subject_id' => 'required_if:teachers.*.role,subject_teacher|nullable|exists:subjects,id',
        ]);

        // Get the selected academic year
        $academicYear = AcademicYear::findOrFail($request->academic_year_id);

        $existingClass = Classes::where('school_id', auth()->user()->school_id)
            ->where('name', $request->name)
            ->where('section', $request->section)
            ->where('academic_year', $academicYear->year_name) // Use year_name from academic year
            ->first();

        if ($existingClass) {
            return redirect()->back()
                ->with('error', 'A class with the same name, section, and academic year already exists.')
                ->withInput();
        }

        try {
            DB::transaction(function () use ($request, $academicYear) {
                // Create class with academic year name from the selected academic year
                $class = Classes::create([
                    'school_id' => auth()->user()->school_id,
                    'name' => $request->name,
                    'section' => $request->section,
                    'academic_year' => $academicYear->year_name, // Use the year_name from academic year
                    'capacity' => $request->capacity,
                    'description' => $request->description,
                ]);

                if ($request->teachers) {
                    $teachersData = [];
                    $subjectsData = [];

                    foreach ($request->teachers as $teacher) {
                        // Convert user_id to teacher_id for class_teacher table
                        $teacherRecord = \App\Models\Teacher::where('user_id', $teacher['teacher_id'])
                            ->where('school_id', auth()->user()->school_id)
                            ->first();

                        if ($teacherRecord) {
                            $teachersData[$teacherRecord->id] = ['role' => $teacher['role']];

                            if ($teacher['role'] === 'subject_teacher' && !empty($teacher['subject_id'])) {
                                $subjectsData[$teacher['subject_id']] = ['teacher_id' => $teacherRecord->id];
                            }
                        }
                    }

                    $class->teachers()->sync($teachersData);
                    $class->subjects()->sync($subjectsData);
                }
            });

            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Class created successfully.');
        } catch (\Exception $e) {
            Log::error('Class creation failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to create class: ' . $e->getMessage())
                ->withInput();
        }
    }
    public function edit(Classes $class)
    {
        if ($class->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        // Get teachers with both user and teacher information
        $teachers = \App\Models\Teacher::with('user')
            ->where('school_id', auth()->user()->school_id)
            ->where('status', 'active')
            ->get()
            ->map(function ($teacher) {
                return [
                    'id' => $teacher->user_id, // Use user_id for frontend compatibility
                    'teacher_id' => $teacher->id, // Actual teacher table ID
                    'first_name' => $teacher->user->first_name,
                    'last_name' => $teacher->user->last_name,
                    'employee_id' => $teacher->employee_id
                ];
            });

        $subjects = Subject::where('school_id', auth()->user()->school_id)->get();

        $existingClasses = Classes::where('school_id', auth()->user()->school_id)
            ->where('id', '!=', $class->id)
            ->get(['name', 'section', 'academic_year']);

        // Load teachers with pivot data
        $class->load(['teachers' => function ($query) {
            $query->withPivot('role');
        }]);

        // Load subjects with teacher_id pivot
        $class->load(['subjects' => function ($query) {
            $query->withPivot('teacher_id');
        }]);

        // Create combined teachers array
        $teachersWithSubjects = [];

        // First, add all teachers from class_teacher table
        foreach ($class->teachers as $teacher) {
            $teacherData = [
                'teacher_id' => $teacher->user_id, // Use user_id for frontend
                'role' => $teacher->pivot->role,
                'subject_id' => ''
            ];

            // If teacher is a subject teacher, find their assigned subject from class_subject
            if ($teacher->pivot->role === 'subject_teacher') {
                $subjectAssignment = $class->subjects->first(function ($subject) use ($teacher) {
                    return $subject->pivot->teacher_id == $teacher->id;
                });

                if ($subjectAssignment) {
                    $teacherData['subject_id'] = $subjectAssignment->id;
                }
            }

            $teachersWithSubjects[] = $teacherData;
        }

        // Also check if there are teachers in class_subject who might not be in class_teacher
        foreach ($class->subjects as $subject) {
            if ($subject->pivot->teacher_id) {
                $teacherUser = \App\Models\Teacher::find($subject->pivot->teacher_id);
                if ($teacherUser && !in_array($teacherUser->user_id, array_column($teachersWithSubjects, 'teacher_id'))) {
                    $teachersWithSubjects[] = [
                        'teacher_id' => $teacherUser->user_id,
                        'role' => 'subject_teacher',
                        'subject_id' => $subject->id
                    ];
                }
            }
        }

        return Inertia::render('School/Admin/Academics/Classes/Edit', [
            'class' => $class,
            'teachers' => $teachers,
            'subjects' => $subjects,
            'existingClasses' => $existingClasses,
            'teachersWithSubjects' => $teachersWithSubjects,
        ]);
    }
    public function update(Request $request, Classes $class)
    {
        if ($class->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'section' => 'nullable|string|max:255',
            'academic_year' => 'required|string|max:255',
            'capacity' => 'required|integer|min:1',
            'description' => 'nullable|string',
            'teachers' => 'nullable|array',
            'teachers.*.teacher_id' => 'required|exists:users,id',
            'teachers.*.role' => 'required|in:homeroom,assistant,subject_teacher',
            'teachers.*.subject_id' => 'required_if:teachers.*.role,subject_teacher|nullable|exists:subjects,id',
        ]);

        $existingClass = Classes::where('school_id', auth()->user()->school_id)
            ->where('name', $request->name)
            ->where('section', $request->section)
            ->where('academic_year', $request->academic_year)
            ->where('id', '!=', $class->id)
            ->first();

        if ($existingClass) {
            return redirect()->back()
                ->with('error', 'A class with the same name, section, and academic year already exists.')
                ->withInput();
        }

        try {
            DB::transaction(function () use ($request, $class) {
                $academicYear = AcademicYear::firstOrCreate(
                    [
                        'school_id' => auth()->user()->school_id,
                        'year_name' => $request->academic_year,
                    ],
                    [
                        'start_date' => $this->calculateStartDate($request->academic_year),
                        'end_date' => $this->calculateEndDate($request->academic_year),
                        'is_current' => false,
                    ]
                );

                // Update class
                $class->update([
                    'name' => $request->name,
                    'section' => $request->section,
                    'academic_year' => $request->academic_year,
                    'capacity' => $request->capacity,
                    'description' => $request->description,
                ]);

                $teachersData = [];
                $subjectsData = [];
                if ($request->teachers) {
                    foreach ($request->teachers as $teacher) {
                        // Convert user_id to teacher_id for class_teacher table
                        $teacherRecord = \App\Models\Teacher::where('user_id', $teacher['teacher_id'])
                            ->where('school_id', auth()->user()->school_id)
                            ->first();

                        if ($teacherRecord) {
                            $teachersData[$teacherRecord->id] = ['role' => $teacher['role']];

                            if ($teacher['role'] === 'subject_teacher' && !empty($teacher['subject_id'])) {
                                $subjectsData[$teacher['subject_id']] = ['teacher_id' => $teacherRecord->id];
                            }
                        }
                    }
                }
                $class->teachers()->sync($teachersData);
                $class->subjects()->sync($subjectsData);
            });

            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Class updated successfully.');
        } catch (\Exception $e) {
            Log::error('Class update failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to update class: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function show(Classes $class)
    {
        if ($class->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        // Load all relationships for the class details with user data
        $class->load([
            'homeroomTeacher.user',
            'teachers.user', // Load user relationship for teachers
            'subjects' => function ($query) {
                $query->withPivot('teacher_id'); // Make sure to load the teacher_id pivot
            },
            'students.user',
        ]);

        // Group teachers by role for better display
        $teachersByRole = [
            'homeroom' => $class->teachers->where('pivot.role', 'homeroom'),
            'subject_teachers' => $class->teachers->where('pivot.role', 'subject_teacher'),
            'assistants' => $class->teachers->where('pivot.role', 'assistant'),
        ];

        // Process subjects with teacher names
        $subjectsWithTeachers = $class->subjects->map(function ($subject) {
            $teacher = null;
            if ($subject->pivot->teacher_id) {
                $teacherRecord = \App\Models\Teacher::with('user')
                    ->find($subject->pivot->teacher_id);
                if ($teacherRecord && $teacherRecord->user) {
                    $teacher = $teacherRecord->user;
                }
            }

            return [
                'id' => $subject->id,
                'name' => $subject->name,
                'code' => $subject->code,
                'description' => $subject->description,
                'teacher' => $teacher ? [
                    'id' => $teacher->id,
                    'first_name' => $teacher->first_name,
                    'last_name' => $teacher->last_name,
                ] : null
            ];
        });

        return Inertia::render('School/Admin/Academics/Classes/Show', [
            'class' => $class,
            'teachersByRole' => $teachersByRole,
            'subjectsWithTeachers' => $subjectsWithTeachers,
        ]);
    }

    public function destroy(Classes $class)
    {
        if ($class->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        try {
            DB::transaction(function () use ($class) {
                $class->teachers()->detach();
                $class->subjects()->detach();
                $class->delete();
            });

            return redirect()->route('school-admin.academics.index')
                ->with('success', 'Class deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Class deletion failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to delete class: ' . $e->getMessage());
        }
    }

    public function getTeachersBySubject(Request $request, $subjectId)
    {
        try {
            Log::info("Fetching teachers for subject: {$subjectId}, School: " . auth()->user()->school_id);

            $teachers = User::where('school_id', auth()->user()->school_id)
                ->where('role', 'teacher')
                ->where('is_active', true)
                ->get(['id', 'first_name', 'last_name'])
                ->toArray();

            Log::info("Found teachers: " . count($teachers));

            return response()->json($teachers);
        } catch (\Exception $e) {
            Log::error("Error fetching teachers: " . $e->getMessage());
            return response()->json([]);
        }
    }
    public function getSubjectsByTeacher(Request $request, $teacherId)
    {
        try {
            Log::info("Fetching subjects for teacher: {$teacherId}, School: " . auth()->user()->school_id);

            // Get the teacher's user ID and find the teacher record
            $teacherUser = User::find($teacherId);
            if (!$teacherUser) {
                Log::warning("Teacher user not found: {$teacherId}");
                return response()->json([]);
            }

            // Get the teacher record from teachers table
            $teacher = \App\Models\Teacher::where('user_id', $teacherId)
                ->where('school_id', auth()->user()->school_id)
                ->first();

            if (!$teacher) {
                Log::warning("Teacher record not found for user: {$teacherId}");
                return response()->json([]);
            }

            // Get subjects that this teacher is qualified to teach
            $subjects = Subject::where('school_id', auth()->user()->school_id)
                ->whereHas('teachers', function ($query) use ($teacher) {
                    $query->where('teachers.id', $teacher->id);
                })
                ->get(['id', 'name'])
                ->toArray();

            Log::info("Found subjects for teacher {$teacherId}: " . count($subjects));

            return response()->json($subjects);
        } catch (\Exception $e) {
            Log::error("Error fetching subjects: " . $e->getMessage());
            return response()->json([]);
        }
    }

    private function calculateStartDate(string $academicYear): string
    {
        if (str_contains($academicYear, '-')) {
            $year = explode('-', $academicYear)[0];
            return $year . '-09-01';
        }

        return $academicYear . '-09-01';
    }

    private function calculateEndDate(string $academicYear): string
    {
        if (str_contains($academicYear, '-')) {
            $year = explode('-', $academicYear)[1];
            return $year . '-06-30';
        }

        $year = intval($academicYear) + 1;
        return $year . '-06-30';
    }
}
