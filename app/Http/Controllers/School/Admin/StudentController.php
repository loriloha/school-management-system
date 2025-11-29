<?php

namespace App\Http\Controllers\School\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Models\School;
use App\Models\Classes;
use App\Models\Student;
use App\Models\Guardian;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\Storage;

class StudentController extends Controller
{
    public function index(Request $request)
{
    $query = Student::with(['user', 'guardians.user'])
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
                })->orWhere('admission_number', 'like', "%{$search}%");
            });
        }

        // Filter by grade level
        if ($request->has('grade_level') && $request->grade_level) {
            $q->where('grade_level', $request->grade_level);
        }

        // Filter by status
        if ($request->has('status') && $request->status) {
            $q->where('status', $request->status);
        }
    });

    $students = $query->latest()->paginate(10);

    // Fetch all classes
    $classes = Classes::where('school_id', auth()->user()->school_id)->get();

    // Extract unique grade levels from class names
    $gradeLevels = $classes->map(function ($class) {
        if (preg_match('/Grade\s+(\d+)/i', $class->name, $matches)) {
            return $matches[1];
        }
        return null;
    })->filter()->unique()->sort()->values()->toArray();

    return Inertia::render('School/Admin/Students/Index', [
        'students' => $students,
        'filters' => $request->only(['search', 'grade_level', 'status']),
        'classes' => $classes,
        'gradeLevels' => $gradeLevels,
        'statusOptions' => [
            'active' => 'Active',
            'inactive' => 'Inactive',
            'graduated' => 'Graduated',
            'transferred' => 'Transferred',
        ],
    ]);
}

    public function create()
    {
        $classes = Classes::where('school_id', auth()->user()->school_id)
            ->select('id', 'name', 'section')
            ->orderBy('name')
            ->get();

        // Extract unique grade levels from class names
        $gradeLevels = $classes->map(function ($class) {
            if (preg_match('/Grade\s+(\d+)/i', $class->name, $matches)) {
                return $matches[1];
            }
            return null;
        })->filter()->unique()->sort()->values()->toArray();

        // Get existing guardians for the current school
        $existingGuardians = Guardian::whereHas('user', function ($query) {
            $query->where('school_id', auth()->user()->school_id);
        })
            ->with('user')
            ->get()
            ->map(function ($guardian) {
                return [
                    'id' => $guardian->id,
                    'user' => [
                        'first_name' => $guardian->user->first_name,
                        'last_name' => $guardian->user->last_name,
                        'email' => $guardian->user->email,
                        'phone' => $guardian->user->phone,
                    ],
                    'occupation' => $guardian->occupation,
                ];
            });

        return Inertia::render('School/Admin/Students/Create', [
            'gradeLevels' => $gradeLevels,
            'classes' => $classes,
            'existingGuardians' => $existingGuardians, // Add this line
        ]);
    }

    public function store(Request $request)
    {
        // Determine validation rules based on guardian type
        $validationRules = [
            // Student user fields
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string|max:20',
            'gender' => 'required|in:male,female',
            'address' => 'nullable|string|max:500',
            'profile_img' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',

            // Student specific fields
            'admission_number' => 'required|string|unique:students,admission_number',
            'birth_date' => 'required|date',
            'grade_level' => 'required|string|max:10',
            'section' => 'required|string|max:10',
            'health_info' => 'nullable|string',
            'emergency_contact' => 'nullable|string',
            'blood_group' => 'nullable|string|max:10',
            'enrollment_date' => 'required|date',

            // Guardian relationship
            'relationship_to_student' => 'required|string|max:100',
        ];

        // Add guardian validation rules based on whether using existing or new guardian
        if ($request->has('selected_guardian_id') && $request->selected_guardian_id) {
            // Using existing guardian
            $validationRules['selected_guardian_id'] = 'required|exists:guardians,id';
        } else {
            // Creating new guardian
            $validationRules['guardian_first_name'] = 'required|string|max:255';
            $validationRules['guardian_last_name'] = 'required|string|max:255';
            $validationRules['guardian_email'] = 'required|email|unique:users,email';
            $validationRules['guardian_phone'] = 'required|string|max:20';
            $validationRules['guardian_gender'] = 'required|in:male,female';
            $validationRules['guardian_address'] = 'nullable|string|max:500';
            $validationRules['guardian_occupation'] = 'nullable|string|max:255';
            $validationRules['guardian_profile_img'] = 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120';
        }

        $request->validate($validationRules);

        try {
            DB::transaction(function () use ($request) {
                // Handle student profile image upload
                $studentImagePath = null;
                if ($request->hasFile('profile_img')) {
                    $studentImagePath = $request->file('profile_img')->store('profile-images', 'public');
                }

                // Create student user account
                $studentUser = User::create([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'profile_img' => $studentImagePath,
                    'role' => 'student',
                    'school_id' => auth()->user()->school_id,
                    'username' => $request->email,
                    'password' => Hash::make('password'),
                    'is_active' => true,
                ]);
                event(new Registered($studentUser));

                // Create student record
                $student = Student::create([
                    'user_id' => $studentUser->id,
                    'school_id' => auth()->user()->school_id,
                    'admission_number' => $request->admission_number,
                    'birth_date' => $request->birth_date,
                    'grade_level' => $request->grade_level,
                    'section' => $request->section,
                    'health_info' => $request->health_info,
                    'emergency_contact' => $request->emergency_contact,
                    'blood_group' => $request->blood_group,
                    'enrollment_date' => $request->enrollment_date,
                    'status' => 'active',
                ]);

                // Handle guardian - either use existing or create new
                if ($request->has('selected_guardian_id') && $request->selected_guardian_id) {
                    // Use existing guardian
                    $guardianId = $request->selected_guardian_id;
                } else {
                    // Create new guardian
                    $guardianImagePath = null;
                    if ($request->hasFile('guardian_profile_img')) {
                        $guardianImagePath = $request->file('guardian_profile_img')->store('profile-images', 'public');
                    }

                    // Create guardian user account
                    $guardianUser = User::create([
                        'first_name' => $request->guardian_first_name,
                        'last_name' => $request->guardian_last_name,
                        'email' => $request->guardian_email,
                        'phone' => $request->guardian_phone,
                        'gender' => $request->guardian_gender,
                        'address' => $request->guardian_address ?? $request->address,
                        'profile_img' => $guardianImagePath,
                        'role' => 'parent_guardian',
                        'school_id' => auth()->user()->school_id,
                        'username' => $request->guardian_email,
                        'password' => Hash::make('password'),
                        'is_active' => true,
                    ]);

                    // Create guardian record
                    $guardian = Guardian::create([
                        'user_id' => $guardianUser->id,
                        'occupation' => $request->guardian_occupation,
                    ]);

                    $guardianId = $guardian->id;
                    event(new Registered($guardianUser));
                }

                // Link student and guardian
                DB::table('student_guardian')->insert([
                    'student_id' => $student->id,
                    'guardian_id' => $guardianId,
                    'relationship_to_student' => $request->relationship_to_student,
                    'is_primary' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            });

            return redirect()->route('school-admin.students.index')
                ->with('success', 'Student and guardian created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to create student: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function show(Student $student)
    {
        // Ensure student belongs to current school
        if ($student->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $student->load(['user', 'guardians.user', 'attendances', 'grades.subject']);

        return Inertia::render('School/Admin/Students/Show', [
            'student' => $student,
        ]);
    }

    public function edit(Student $student)
    {
        // Ensure student belongs to current school
        if ($student->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $student->load(['user', 'guardians.user', 'class']);

        // Fetch classes and extract grade levels
        $classes = Classes::where('school_id', auth()->user()->school_id)
            ->select('id', 'name', 'section')
            ->orderBy('name')
            ->get();

        // Get existing guardians for the current school
        $existingGuardians = Guardian::whereHas('user', function ($query) {
            $query->where('school_id', auth()->user()->school_id);
        })
            ->with('user')
            ->get()
            ->map(function ($guardian) {
                return [
                    'id' => $guardian->id,
                    'user' => [
                        'first_name' => $guardian->user->first_name,
                        'last_name' => $guardian->user->last_name,
                        'email' => $guardian->user->email,
                        'phone' => $guardian->user->phone,
                    ],
                    'occupation' => $guardian->occupation,
                ];
            });

        $gradeLevels = $classes->map(function ($class) {
            if (preg_match('/Grade\s+(\d+)/i', $class->name, $matches)) {
                return $matches[1];
            }
            return null;
        })->filter()->unique()->sort()->values()->toArray();

        return Inertia::render('School/Admin/Students/Edit', [
            'student' => $student,
            'gradeLevels' => $gradeLevels,
            'classes' => $classes,
            'existingGuardians' => $existingGuardians,
            'statusOptions' => [
                'active' => 'Active',
                'inactive' => 'Inactive',
                'graduated' => 'Graduated',
                'transferred' => 'Transferred',
            ],
        ]);
    }

    public function update(Request $request, Student $student)
    {
        // Ensure student belongs to current school
        if ($student->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        // Get primary guardian
        $primaryGuardian = $student->guardians->first();

        // Determine validation rules based on guardian type
        $validationRules = [
            // Student user fields
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $student->user_id,
            'phone' => 'nullable|string|max:20',
            'gender' => 'required|in:male,female',
            'address' => 'nullable|string|max:500',
            'profile_img' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',

            // Student specific fields
            'admission_number' => 'required|string|unique:students,admission_number,' . $student->id,
            'birth_date' => 'required|date',
            'grade_level' => 'required|string|max:10',
            'health_info' => 'nullable|string',
            'emergency_contact' => 'nullable|string',
            'blood_group' => 'nullable|string|max:10',
            'enrollment_date' => 'required|date',
            'status' => 'required|in:active,inactive,graduated,transferred',
            'class_id' => 'required|exists:classes,id',

            // Guardian relationship
            'relationship_to_student' => 'required|string|max:100',
        ];

        // Add guardian validation rules based on whether using existing or new guardian
        if ($request->has('selected_guardian_id') && $request->selected_guardian_id) {
            // Using existing guardian
            $validationRules['selected_guardian_id'] = 'required|exists:guardians,id';
        } else {
            // Creating new guardian
            $validationRules['guardian_first_name'] = 'required|string|max:255';
            $validationRules['guardian_last_name'] = 'required|string|max:255';
            $validationRules['guardian_email'] = 'required|email|unique:users,email' . ($primaryGuardian ? ',' . $primaryGuardian->user_id : '');
            $validationRules['guardian_phone'] = 'required|string|max:20';
            $validationRules['guardian_gender'] = 'required|in:male,female';
            $validationRules['guardian_address'] = 'nullable|string|max:500';
            $validationRules['guardian_occupation'] = 'nullable|string|max:255';
            $validationRules['guardian_profile_img'] = 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120';
        }

        $request->validate($validationRules);

        try {
            DB::transaction(function () use ($request, $student, $primaryGuardian) {
                // Check if student email is being changed
                $studentEmailChanged = $student->user->email !== $request->email;

                // Handle student profile image upload
                $profileImagePath = $student->user->profile_img;
                if ($request->hasFile('profile_img')) {
                    if ($profileImagePath && Storage::disk('public')->exists($profileImagePath)) {
                        Storage::disk('public')->delete($profileImagePath);
                    }
                    $profileImagePath = $request->file('profile_img')->store('profile-images', 'public');
                }

                // Update student user account
                $studentUserData = [
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'phone' => $request->phone,
                    'gender' => $request->gender,
                    'address' => $request->address,
                    'profile_img' => $profileImagePath,
                ];

                // Update email if changed
                if ($studentEmailChanged) {
                    $studentUserData['email'] = $request->email;
                    $studentUserData['username'] = $request->email;
                }

                $student->user->update($studentUserData);

                // Update student record
                $student->update([
                    'admission_number' => $request->admission_number,
                    'birth_date' => $request->birth_date,
                    'grade_level' => $request->grade_level,
                    'health_info' => $request->health_info,
                    'emergency_contact' => $request->emergency_contact,
                    'blood_group' => $request->blood_group,
                    'enrollment_date' => $request->enrollment_date,
                    'status' => $request->status,
                    'class_id' => $request->class_id,
                ]);

                // Handle guardian - either use existing or create/update new
                if ($request->has('selected_guardian_id') && $request->selected_guardian_id) {
                    // Using existing guardian
                    $selectedGuardianId = $request->selected_guardian_id;

                    // Check if guardian is changing
                    if (!$primaryGuardian || $primaryGuardian->id != $selectedGuardianId) {
                        // Detach current guardian(s)
                        $student->guardians()->detach();

                        // Attach new guardian
                        DB::table('student_guardian')->insert([
                            'student_id' => $student->id,
                            'guardian_id' => $selectedGuardianId,
                            'relationship_to_student' => $request->relationship_to_student,
                            'is_primary' => true,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    } else {
                        // Update relationship for existing guardian
                        DB::table('student_guardian')
                            ->where('student_id', $student->id)
                            ->where('guardian_id', $primaryGuardian->id)
                            ->update([
                                'relationship_to_student' => $request->relationship_to_student,
                                'updated_at' => now(),
                            ]);
                    }
                } else {
                    // Creating/updating guardian information
                    if ($primaryGuardian) {
                        // Check if guardian email is being changed
                        $guardianEmailChanged = $primaryGuardian->user->email !== $request->guardian_email;

                        // Handle guardian profile image upload
                        $guardianImagePath = $primaryGuardian->user->profile_img;
                        if ($request->hasFile('guardian_profile_img')) {
                            if ($guardianImagePath && Storage::disk('public')->exists($guardianImagePath)) {
                                Storage::disk('public')->delete($guardianImagePath);
                            }
                            $guardianImagePath = $request->file('guardian_profile_img')->store('profile-images', 'public');
                        }

                        // Update guardian user account
                        $guardianUserData = [
                            'first_name' => $request->guardian_first_name,
                            'last_name' => $request->guardian_last_name,
                            'phone' => $request->guardian_phone,
                            'gender' => $request->guardian_gender,
                            'address' => $request->guardian_address,
                            'profile_img' => $guardianImagePath,
                        ];

                        // Update email if changed
                        if ($guardianEmailChanged) {
                            $guardianUserData['email'] = $request->guardian_email;
                            $guardianUserData['username'] = $request->guardian_email;
                        }

                        $primaryGuardian->user->update($guardianUserData);

                        // Update guardian record
                        $primaryGuardian->update([
                            'occupation' => $request->guardian_occupation,
                        ]);

                        // Update relationship in pivot table
                        DB::table('student_guardian')
                            ->where('student_id', $student->id)
                            ->where('guardian_id', $primaryGuardian->id)
                            ->update([
                                'relationship_to_student' => $request->relationship_to_student,
                                'updated_at' => now(),
                            ]);
                    } else {
                        // Create new guardian since none exists
                        $guardianImagePath = null;
                        if ($request->hasFile('guardian_profile_img')) {
                            $guardianImagePath = $request->file('guardian_profile_img')->store('profile-images', 'public');
                        }

                        // Create guardian user account
                        $guardianUser = User::create([
                            'first_name' => $request->guardian_first_name,
                            'last_name' => $request->guardian_last_name,
                            'email' => $request->guardian_email,
                            'phone' => $request->guardian_phone,
                            'gender' => $request->guardian_gender,
                            'address' => $request->guardian_address ?? $request->address,
                            'profile_img' => $guardianImagePath,
                            'role' => 'parent_guardian',
                            'school_id' => auth()->user()->school_id,
                            'username' => $request->guardian_email,
                            'password' => Hash::make('password'),
                            'is_active' => true,
                        ]);

                        // Create guardian record
                        $guardian = Guardian::create([
                            'user_id' => $guardianUser->id,
                            'occupation' => $request->guardian_occupation,
                        ]);

                        // Link student and guardian
                        DB::table('student_guardian')->insert([
                            'student_id' => $student->id,
                            'guardian_id' => $guardian->id,
                            'relationship_to_student' => $request->relationship_to_student,
                            'is_primary' => true,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);

                        event(new Registered($guardianUser));
                    }
                }
            });

            return redirect()->route('school-admin.students.index')
                ->with('success', 'Student and guardian updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to update student: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function destroy(Student $student)
    {
        // Ensure student belongs to current school
        if ($student->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        try {
            DB::transaction(function () use ($student) {
                // Load guardians with their user relationships
                $student->load('guardians.user');

                // Detach all guardians from the student (remove entries from student_guardian pivot table)
                $student->guardians()->detach();

                // Delete student profile image if exists
                if ($student->user->profile_img && Storage::disk('public')->exists($student->user->profile_img)) {
                    Storage::disk('public')->delete($student->user->profile_img);
                }

                // Delete guardian profile images and check if guardians should be deleted
                foreach ($student->guardians as $guardian) {
                    // Check if this guardian is associated with any other students
                    $otherStudentsCount = DB::table('student_guardian')
                        ->where('guardian_id', $guardian->id)
                        ->where('student_id', '!=', $student->id)
                        ->count();

                    // If guardian is only associated with this student, delete the guardian and their user
                    if ($otherStudentsCount === 0) {
                        if ($guardian->user->profile_img && Storage::disk('public')->exists($guardian->user->profile_img)) {
                            Storage::disk('public')->delete($guardian->user->profile_img);
                        }

                        // Delete guardian user account
                        $guardianUser = $guardian->user;
                        $guardian->delete();
                        $guardianUser->delete();
                    }
                }

                // Delete student record and user account
                $user = $student->user;
                $student->delete();
                $user->delete();
            });

            return redirect()->route('school-admin.students.index')
                ->with('success', 'Student deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to delete student: ' . $e->getMessage());
        }
    }

    public function updateProfileImage(Request $request, Student $student)
    {
        // Ensure student belongs to current school
        if ($student->school_id !== auth()->user()->school_id) {
            abort(403);
        }

        $request->validate([
            'profile_img' => 'required|image|mimes:jpeg,png,jpg,gif|max:5120',
        ]);

        try {
            // Handle profile image upload
            $imagePath = null;
            if ($request->hasFile('profile_img')) {
                // Delete old image if exists
                if ($student->user->profile_img && Storage::disk('public')->exists($student->user->profile_img)) {
                    Storage::disk('public')->delete($student->user->profile_img);
                }
                $imagePath = $request->file('profile_img')->store('profile-images', 'public');
            }

            // Update user profile image
            $student->user->update([
                'profile_img' => $imagePath,
            ]);

            return redirect()->back()
                ->with('success', 'Profile image updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to update profile image: ' . $e->getMessage());
        }
    }
}
