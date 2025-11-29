<?php

namespace App\Http\Controllers\School\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Models\School;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\Timetable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\Storage;

class TeacherController extends Controller
{
    public function index(Request $request)
{
    $query = Teacher::with(['user', 'subjects'])
        ->where('school_id', auth()->user()->school_id);

    // Apply filters in a conjunctive manner
    $query->where(function ($q) use ($request) {
        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $q->where(function ($subQuery) use ($search) {
                $subQuery->whereHas('user', function ($userQuery) use ($search) {
                    $userQuery->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })
                ->orWhere('employee_id', 'like', "%{$search}%")
                ->orWhereHas('subjects', function ($subjectQuery) use ($search) {
                    $subjectQuery->where('name', 'like', "%{$search}%");
                });
            });
        }

        // Filter by employment type
        if ($request->has('employment_type') && $request->employment_type) {
            $q->where('employment_type', $request->employment_type);
        }

        // Filter by status
        if ($request->has('status') && $request->status) {
            $q->where('status', $request->status);
        }
    });

    $teachers = $query->latest()->paginate(10);

    return Inertia::render('School/Admin/Teachers/Index', [
        'teachers' => $teachers,
        'filters' => $request->only(['search', 'employment_type', 'status']),
        'employmentTypes' => [
            'full_time' => 'Full Time',
            'part_time' => 'Part Time',
            'contract' => 'Contract',
            'substitute' => 'Substitute',
        ],
        'statusOptions' => [
            'active' => 'Active',
            'inactive' => 'Inactive',
            'on_leave' => 'On Leave',
            'terminated' => 'Terminated',
        ],
        'qualifications' => [
            'diploma' => 'Diploma',
            'bachelors' => 'Bachelor\'s Degree',
            'masters' => 'Master\'s Degree',
            'phd' => 'PhD',
            'certificate' => 'Certificate',
        ],
    ]);
}

    public function create()
    {
        // Get subjects for the current school
        $subjects = Subject::where('school_id', auth()->user()->school_id)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'description']);

        return Inertia::render('School/Admin/Teachers/Create', [
            'employmentTypes' => [
                'full_time' => 'Full Time',
                'part_time' => 'Part Time',
                'contract' => 'Contract',
                'substitute' => 'Substitute',
            ],
            'qualifications' => [
                'diploma' => 'Diploma',
                'bachelors' => 'Bachelor\'s Degree',
                'masters' => 'Master\'s Degree',
                'phd' => 'PhD',
                'certificate' => 'Certificate',
            ],
            'statusOptions' => [
                'active' => 'Active',
                'inactive' => 'Inactive',
                'on_leave' => 'On Leave',
                'terminated' => 'Terminated',
            ],
            'subjects' => $subjects,
            'subjectLevels' => [
                'primary' => 'Primary',
                'secondary' => 'Secondary',
                'both' => 'Both Levels',
            ],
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
        // Teacher user fields
        'first_name' => 'required|string|max:255',
        'last_name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'phone' => 'nullable|string|max:20',
        'gender' => 'required|in:male,female',
        'address' => 'nullable|string|max:500',
        'profile_img' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',

        // Teacher specific fields
        'employee_id' => 'required|string|unique:teachers,employee_id',
        'qualification' => 'required|string',
        'specialization' => 'required|string|max:255',
        'years_of_experience' => 'required|integer|min:0',
        'joining_date' => 'required|date',
        'employment_type' => 'required|string',
        'salary' => 'nullable|numeric|min:0',
        'status' => 'required|string',
        'notes' => 'nullable|string',

        // Subjects validation
        'subjects' => 'nullable|array',
        'subjects.*.subject_id' => 'required_if:subjects.*.is_existing,true|exists:subjects,id',
        'subjects.*.name' => 'required_if:subjects.*.is_new,true|string|max:255',
        'subjects.*.code' => 'nullable|string|max:50',
        'subjects.*.description' => 'nullable|string|max:500',
        'subjects.*.proficiency_level' => 'required|in:beginner,intermediate,advanced,expert',
        'subjects.*.years_experience' => 'required|integer|min:0',
        'subjects.*.subject_years_experience' => 'sometimes|integer|min:0',
    ]);

    try {
        DB::transaction(function () use ($request) {
            // Handle profile image upload
            $imagePath = null;
            if ($request->hasFile('profile_img')) {
                $imagePath = $request->file('profile_img')->store('profile-images', 'public');
            }

            // Create teacher user account
            $teacherUser = User::create([
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'email' => $request->email,
                'phone' => $request->phone,
                'gender' => $request->gender,
                'address' => $request->address,
                'profile_img' => $imagePath,
                'role' => 'teacher',
                'school_id' => auth()->user()->school_id,
                'username' => $request->email,
                'password' => Hash::make('password'), // Default password
                'is_active' => true,
            ]);

            // Create teacher record
            $teacher = Teacher::create([
                'user_id' => $teacherUser->id,
                'school_id' => auth()->user()->school_id,
                'employee_id' => $request->employee_id,
                'qualification' => $request->qualification,
                'specialization' => $request->specialization,
                'years_of_experience' => $request->years_of_experience,
                'joining_date' => $request->joining_date,
                'employment_type' => $request->employment_type,
                'salary' => $request->salary,
                'status' => $request->status,
                'notes' => $request->notes,
            ]);

            

            // Handle subjects from the combined subjects array
            if ($request->has('subjects') && !empty($request->subjects)) {
                $subjects = $request->subjects; // Already an array, no need for json_decode
                
                
                if (is_array($subjects) && count($subjects) > 0) {
                    $syncData = [];
                    
                    foreach ($subjects as $subjectData) {
                        
                        
                        if (isset($subjectData['is_existing']) && $subjectData['is_existing']) {
                            // Handle existing subject
                            $subjectId = $subjectData['subject_id'];
                            $syncData[$subjectId] = [
                                'school_id' => auth()->user()->school_id,
                                'teacher_id' => $teacher->id,
                                'proficiency_level' => $subjectData['proficiency_level'] ?? 'intermediate',
                                'years_experience' => $subjectData['years_experience'] ?? $request->years_of_experience,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ];
                            } elseif (isset($subjectData['is_new']) && $subjectData['is_new']) {
                            // Handle new subject
                            $subject = Subject::create([
                                'school_id' => auth()->user()->school_id,
                                'name' => $subjectData['name'],
                                'code' => $subjectData['code'] ?? null,
                                'description' => $subjectData['description'] ?? null,
                            ]);

                            
                            // Add to sync data
                            $syncData[$subject->id] = [
                                'school_id' => auth()->user()->school_id,
                                'teacher_id' => $teacher->id,
                                'proficiency_level' => $subjectData['proficiency_level'] ?? 'intermediate',
                                'years_experience' => $subjectData['years_experience'] ?? $subjectData['subject_years_experience'] ?? $request->years_of_experience,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ];
                            
                        }
                    }

                    // Sync all subjects with the teacher
                    if (!empty($syncData)) {
                        $teacher->subjects()->sync($syncData);
                        
                    } 
                }
            } 

          
            event(new Registered($teacherUser));
        });
             
        return redirect()->route('school-admin.teachers.index')
            ->with('success', 'Teacher created successfully.');
    } catch (\Exception $e) {
        
        return redirect()->back()
            ->with('error', 'Failed to create teacher: ' . $e->getMessage())
            ->withInput();
    }
}

    public function show(Teacher $teacher)
    {
        // Ensure teacher belongs to current school
        if ($teacher->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $teacher->load(['user', 'classes', 'subjects']);

        return Inertia::render('School/Admin/Teachers/Show', [
            'teacher' => $teacher,
        ]);
    }

    public function edit(Teacher $teacher)
    {
        // Ensure teacher belongs to current school
        if ($teacher->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $teacher->load(['user', 'subjects']);

        // Get subjects for the current school
        $subjects = Subject::where('school_id', auth()->user()->school_id)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'description']);

        // Get teacher's current subject IDs
        $teacherSubjectIds = $teacher->subjects->pluck('id')->toArray();

        return Inertia::render('School/Admin/Teachers/Edit', [
            'teacher' => $teacher,
            'teacherSubjectIds' => $teacherSubjectIds,
            'employmentTypes' => [
                'full_time' => 'Full Time',
                'part_time' => 'Part Time',
                'contract' => 'Contract',
                'substitute' => 'Substitute',
            ],
            'qualifications' => [
                'diploma' => 'Diploma',
                'bachelors' => 'Bachelor\'s Degree',
                'masters' => 'Master\'s Degree',
                'phd' => 'PhD',
                'certificate' => 'Certificate',
            ],
            'statusOptions' => [
                'active' => 'Active',
                'inactive' => 'Inactive',
                'on_leave' => 'On Leave',
                'terminated' => 'Terminated',
            ],
            'subjects' => $subjects,
            'subjectLevels' => [
                'primary' => 'Primary',
                'secondary' => 'Secondary',
                'both' => 'Both Levels',
            ],
            'proficiencyLevels' => [
                'beginner' => 'Beginner',
                'intermediate' => 'Intermediate',
                'advanced' => 'Advanced',
                'expert' => 'Expert',
            ],
        ]);
    }

    // In TeacherController.php - update method
public function update(Request $request, Teacher $teacher)
{
    // Ensure teacher belongs to current school
    if ($teacher->school_id !== auth()->user()->school_id) {
        abort(403);
    }

    $request->validate([
        'first_name' => 'required|string|max:255',
        'last_name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email,' . $teacher->user_id,
        'phone' => 'nullable|string|max:20',
        'gender' => 'required|in:male,female',
        'address' => 'nullable|string|max:500',
        'profile_img' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',

        // Teacher specific fields
        'employee_id' => 'required|string|unique:teachers,employee_id,' . $teacher->id,
        'qualification' => 'required|string',
        'specialization' => 'required|string|max:255',
        'years_of_experience' => 'required|integer|min:0',
        'joining_date' => 'required|date',
        'employment_type' => 'required|string',
        'salary' => 'nullable|numeric|min:0',
        'status' => 'required|string',
        'notes' => 'nullable|string',

        // Subjects validation
        'subjects' => 'nullable|array',
        'subjects.*.subject_id' => 'required_if:subjects.*.is_existing,true|exists:subjects,id',
        'subjects.*.name' => 'required_if:subjects.*.is_new,true|string|max:255',
        'subjects.*.code' => 'nullable|string|max:50',
        'subjects.*.description' => 'nullable|string|max:500',
        'subjects.*.proficiency_level' => 'required|in:beginner,intermediate,advanced,expert',
        'subjects.*.years_experience' => 'required|integer|min:0',
        'subjects.*.subject_years_experience' => 'sometimes|integer|min:0',
    ]);

    try {
        DB::transaction(function () use ($request, $teacher) {
            // Get current subjects BEFORE any changes
            $currentSubjectIds = $teacher->subjects->pluck('id')->toArray();
            
            $emailChanged = $teacher->user->email !== $request->email;
            
            // Handle profile image upload - ONLY if a new file is provided
            $imagePath = $teacher->user->profile_img;
            if ($request->hasFile('profile_img')) {
                // Delete old image if exists
                if ($imagePath && Storage::disk('public')->exists($imagePath)) {
                    Storage::disk('public')->delete($imagePath);
                }
                $imagePath = $request->file('profile_img')->store('profile-images', 'public');
            }
            
            if ($emailChanged) {
                // Use the User model's updateEmail method (same as when user changes their own email)
                $teacher->user->updateEmail($request->email);
                
                // Update user account
                $teacher->user->update([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'phone' => $request->phone,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'profile_img' => $imagePath,
                ]);
            } else {
                $teacher->user->update([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'phone' => $request->phone,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'profile_img' => $imagePath,
                ]);
            }

            // Update teacher record
            $teacher->update([
                'employee_id' => $request->employee_id,
                'qualification' => $request->qualification,
                'specialization' => $request->specialization,
                'years_of_experience' => $request->years_of_experience,
                'joining_date' => $request->joining_date,
                'employment_type' => $request->employment_type,
                'salary' => $request->salary,
                'status' => $request->status,
                'notes' => $request->notes,
            ]);

            // Handle subjects from the combined subjects array
            $syncData = [];
            $newSubjectIds = [];
            
            if ($request->has('subjects') && !empty($request->subjects)) {
                $subjects = $request->subjects;
                
                if (is_array($subjects) && count($subjects) > 0) {
                    foreach ($subjects as $subjectData) {
                        if (isset($subjectData['is_existing']) && $subjectData['is_existing']) {
                            // Handle existing subject
                            $subjectId = $subjectData['subject_id'];
                            $newSubjectIds[] = $subjectId;
                            $syncData[$subjectId] = [
                                'school_id' => auth()->user()->school_id,
                                'teacher_id' => $teacher->id,
                                'proficiency_level' => $subjectData['proficiency_level'] ?? 'intermediate',
                                'years_experience' => $subjectData['years_experience'] ?? $request->years_of_experience,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ];
                        } elseif (isset($subjectData['is_new']) && $subjectData['is_new']) {
                            // Handle new subject
                            $subject = Subject::create([
                                'school_id' => auth()->user()->school_id,
                                'name' => $subjectData['name'],
                                'code' => $subjectData['code'] ?? null,
                                'description' => $subjectData['description'] ?? null,
                            ]);

                            $newSubjectIds[] = $subject->id;
                            $syncData[$subject->id] = [
                                'school_id' => auth()->user()->school_id,
                                'teacher_id' => $teacher->id,
                                'proficiency_level' => $subjectData['proficiency_level'] ?? 'intermediate',
                                'years_experience' => $subjectData['years_experience'] ?? $subjectData['subject_years_experience'] ?? $request->years_of_experience,
                                'created_at' => now(),
                                'updated_at' => now(),
                            ];
                        }
                    }
                }
            }

            // Sync all subjects with the teacher
            $teacher->subjects()->sync($syncData);
            
            // Detect and handle removed subjects
            $removedSubjectIds = array_diff($currentSubjectIds, $newSubjectIds);
            
            if (!empty($removedSubjectIds)) {
                $this->cleanupTeacherSubjectRelationships($teacher->id, $removedSubjectIds);
            }
        });

        return redirect()->route('school-admin.teachers.index')
            ->with('success', 'Teacher updated successfully.');
    } catch (\Exception $e) {
        return redirect()->back()
            ->with('error', 'Failed to update teacher: ' . $e->getMessage());
    }
}

/**
 * Clean up timetable entries and class-subject relationships when a teacher is removed from a subject
 */
private function cleanupTeacherSubjectRelationships($teacherId, $removedSubjectIds)
{
    // 1. Remove timetable entries where this teacher teaches the removed subjects
    $timetableCount = Timetable::where('teacher_id', $teacherId)
        ->whereIn('subject_id', $removedSubjectIds)
        ->update(['is_active' => false]);
    
    // 2. For class_subject table, we need to either:
    //    a) Find another teacher for the subject, or 
    //    b) Delete the relationship if no other teacher is available
    $classSubjectCount = 0;
    
    // Get all class_subject entries for this teacher and removed subjects
    $classSubjectEntries = DB::table('class_subject')
        ->where('teacher_id', $teacherId)
        ->whereIn('subject_id', $removedSubjectIds)
        ->get();
    
    foreach ($classSubjectEntries as $entry) {
        // Check if there's another teacher who can teach this subject in the same class
        $alternativeTeacher = DB::table('class_subject')
            ->where('class_id', $entry->class_id)
            ->where('subject_id', $entry->subject_id)
            ->where('teacher_id', '!=', $teacherId)
            ->first();
        
        if ($alternativeTeacher) {
            // If alternative teacher exists, reassign to them
            DB::table('class_subject')
                ->where('class_id', $entry->class_id)
                ->where('subject_id', $entry->subject_id)
                ->where('teacher_id', $teacherId)
                ->update(['teacher_id' => $alternativeTeacher->teacher_id]);
        } else {
            // If no alternative teacher, delete the relationship
            DB::table('class_subject')
                ->where('class_id', $entry->class_id)
                ->where('subject_id', $entry->subject_id)
                ->where('teacher_id', $teacherId)
                ->delete();
        }
        
        $classSubjectCount++;
    }
    
    // 3. Update class_teacher relationships where role is subject_teacher for these subjects
    $classesWithRemovedSubjects = DB::table('class_subject')
        ->where('teacher_id', $teacherId)
        ->whereIn('subject_id', $removedSubjectIds)
        ->pluck('class_id')
        ->unique();
    
    $classTeacherUpdates = 0;
    foreach ($classesWithRemovedSubjects as $classId) {
        // Check if teacher has any other subjects in this class
        $hasOtherSubjects = DB::table('class_subject')
            ->where('teacher_id', $teacherId)
            ->where('class_id', $classId)
            ->whereNotIn('subject_id', $removedSubjectIds)
            ->exists();
            
        if (!$hasOtherSubjects) {
            // Remove subject_teacher role if no other subjects remain
            $deleted = DB::table('class_teacher')
                ->where('teacher_id', $teacherId)
                ->where('class_id', $classId)
                ->where('role', 'subject_teacher')
                ->delete();
            $classTeacherUpdates += $deleted;
        }
    }
    
    

    
    // Log the cleanup action
}
    public function destroy(Teacher $teacher)
{
    // Ensure teacher belongs to current school
    if ($teacher->school_id !== auth()->user()->school_id) {
        abort(403);
    }

    try {
        DB::transaction(function () use ($teacher) {
            // Get teacher's subject IDs before deletion
            $teacherSubjectIds = $teacher->subjects->pluck('id')->toArray();
            
            // Clean up timetable and class-subject relationships
            if (!empty($teacherSubjectIds)) {
                $this->cleanupTeacherSubjectRelationships($teacher->id, $teacherSubjectIds);
            }
            
            // Remove from class_teacher table completely (all roles)
            DB::table('class_teacher')
                ->where('teacher_id', $teacher->id)
                ->delete();
            
            // Remove from teacher_subject table
            $teacher->subjects()->detach();

            // Delete profile image if exists
            if ($teacher->user->profile_img && Storage::disk('public')->exists($teacher->user->profile_img)) {
                Storage::disk('public')->delete($teacher->user->profile_img);
            }

            // Delete teacher record and user account
            $user = $teacher->user;
            $teacher->delete();
            $user->delete();
        });

        return redirect()->route('school-admin.teachers.index')
            ->with('success', 'Teacher deleted successfully.');
    } catch (\Exception $e) {
        return redirect()->back()
            ->with('error', 'Failed to delete teacher: ' . $e->getMessage());
    }
}


}
