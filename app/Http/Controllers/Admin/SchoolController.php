<?php

namespace App\Http\Controllers\Admin;

use App\Models\User;
use Inertia\Inertia;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Illuminate\Support\Facades\DB;
use App\Models\SchoolAdministrator;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\Storage;


class SchoolController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $schools = School::withCount(['users', 'students', 'teachers'])
            ->when($request->input('search'), function ($query, $search) {
                $query->search($search);
            })
            ->when($request->input('type'), function ($query, $type) {
                $query->byType($type);
            })
            ->when($request->input('status'), function ($query, $status) {
                $query->where('is_active', $status === 'active');
            })
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Schools/Index', [
            'schools' => $schools,
            'filters' => $request->only(['search', 'type', 'status']),
            'schoolTypes' => [
                'public' => 'Public School',
                'private' => 'Private School',
                'international' => 'International School'
            ],
            'schoolLevels' => [
                'primary' => 'Primary Only',
                'secondary' => 'Secondary Only',
                'both' => 'Primary & Secondary'
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {

        return Inertia::render('Admin/Schools/Create', [
            'schoolTypes' => [
                'public' => 'Public School',
                'private' => 'Private School',
                'international' => 'International School'
            ],
            'schoolLevels' => [
                'primary' => 'Primary Only',
                'secondary' => 'Secondary Only',
                'both' => 'Primary & Secondary'
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

        $request->validate([
            // School validation
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:schools,code',
            'address' => 'required|string|max:500',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'establishment_date' => 'required|date',
            'type' => 'required|in:public,private,international',
            'level' => 'required|in:primary,secondary,both',
            'max_students' => 'required|integer|min:1',
            'logo' => 'nullable|image|max:2048',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string|max:1000',
            'is_active' => 'boolean',

            // School Admin validation
            'admin_first_name' => 'required|string|max:255',
            'admin_last_name' => 'required|string|max:255',
            'admin_email' => 'required|string|email|max:255|unique:users,email',
            'admin_password' => ['required', 'confirmed', Rules\Password::defaults()],
            'admin_phone' => 'nullable|string|max:20',
            'admin_address' => 'nullable|string|max:500',
            'admin_gender' => 'required|in:male,female',
        ]);

        try {
            // Start database transaction
            DB::beginTransaction();

            // Handle logo upload
            $logoPath = null;
            if ($request->hasFile('logo')) {
                $logoPath = $request->file('logo')->store('schools/logos', 'public');
            }

            // Create school
            $school = School::create([
                'name' => $request->name,
                'code' => $request->code,
                'address' => $request->address,
                'phone' => $request->phone,
                'email' => $request->email,
                'establishment_date' => $request->establishment_date,
                'type' => $request->type,
                'level' => $request->level,
                'max_students' => $request->max_students,
                'logo_path' => $logoPath,
                'website' => $request->website,
                'description' => $request->description,
                'is_active' => $request->is_active ?? true,
                'academic_settings' => [
                    'grading_system' => 'percentage',
                    'attendance_threshold' => 75,
                    'exam_weightage' => 60,
                ],
                'fee_settings' => [
                    'late_fee_percentage' => 5,
                    'due_date_reminder_days' => 7,
                ]
            ]);

            // Generate username from first and last name
            $username = strtolower($request->admin_first_name . '.' . $request->admin_last_name);

            // Check if username already exists and make it unique if needed
            $counter = 1;
            $originalUsername = $username;
            while (User::where('username', $username)->exists()) {
                $username = $originalUsername . $counter;
                $counter++;
            }

            // Create school admin user
            $admin = User::create([
                'first_name' => $request->admin_first_name,
                'last_name' => $request->admin_last_name,
                'email' => $request->admin_email,
                'password' => Hash::make($request->admin_password),
                'role' => 'school_admin',
                'school_id' => $school->id, // Link to the created school
                'phone' => $request->admin_phone,
                'address' => $request->admin_address,
                'gender' => $request->admin_gender,
                'is_active' => true,
                'username' => $username,
            ]);
             event(new Registered($admin));

            DB::commit();

            return redirect()->route('admin.schools.index')
                ->with('success', 'School and administrator account created successfully!');
        } catch (\Exception $e) {
            DB::rollBack();

            // Delete uploaded logo if creation fails
            if (isset($logoPath)) {
                Storage::disk('public')->delete($logoPath);
            }

            return redirect()->back()
                ->with('error', 'Failed to create school: ' . $e->getMessage())
                ->withInput();
        }
    }


    /**
     * Display the specified resource.
     */
    public function show(School $school)
    {
        $school->loadCount(['users', 'students', 'teachers']);
        // $school->load(['currentAcademicYear']);
        // Calculate capacity percentage
        $capacityPercentage = $school->max_students > 0
            ? round(($school->students_count / $school->max_students) * 100, 1)
            : 0;
        return Inertia::render('Admin/Schools/Show', [
            'school' => $school,
            'stats' => [
                'total_users' => $school->users_count,
                'total_students' => $school->students_count,
                'total_teachers' => $school->teachers_count,
                'capacity_percentage' => $capacityPercentage,
                'is_at_capacity' => $capacityPercentage >= 90,
            ]
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(School $school)
    {
        return Inertia::render('Admin/Schools/Edit', [
            'school' => $school,
            'schoolTypes' => [
                'public' => 'Public School',
                'private' => 'Private School',
                'international' => 'International School'
            ],
            'schoolLevels' => [
                'primary' => 'Primary Only',
                'secondary' => 'Secondary Only',
                'both' => 'Primary & Secondary'
            ]
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, School $school)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('schools')->ignore($school->id)
            ],
            'address' => 'required|string|max:500',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'establishment_date' => 'required|date',
            'type' => 'required|in:public,private,international',
            'level' => 'required|in:primary,secondary,both',
            'max_students' => 'required|integer|min:1',
            'logo' => 'nullable|image|max:2048',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string|max:1000',
            'is_active' => 'boolean',
        ]);

        try {
            $logoPath = $school->logo_path;
            if ($request->hasFile('logo')) {
                // Delete old logo if exists
                if ($school->logo_path) {
                    Storage::disk('public')->delete($school->logo_path);
                }
                $logoPath = $request->file('logo')->store('schools/logos', 'public');
            }

            $school->update([
                'name' => $request->name,
                'code' => $request->code,
                'address' => $request->address,
                'phone' => $request->phone,
                'email' => $request->email,
                'establishment_date' => $request->establishment_date,
                'type' => $request->type,
                'level' => $request->level,
                'max_students' => $request->max_students,
                'logo_path' => $logoPath,
                'website' => $request->website,
                'description' => $request->description,
                'is_active' => $request->is_active ?? $school->is_active,
            ]);

            return redirect()->route('admin.schools.index')
                ->with('success', 'School updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to update school: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(School $school)
    {
        try {
            // Check if school has users
            if ($school->users()->exists()) {
                return redirect()->back()
                    ->with('error', 'Cannot delete school that has users. Please transfer or remove users first.');
            }

            // Delete logo if exists
            if ($school->logo_path) {
                Storage::disk('public')->delete($school->logo_path);
            }

            $school->delete();

            return redirect()->route('admin.schools.index')
                ->with('success', 'School deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to delete school: ' . $e->getMessage());
        }
    }


    public function bulkActivate(Request $request)
    {
        $request->validate([
            'school_ids' => 'required|array',
            'school_ids.*' => 'exists:schools,id'
        ]);

        try {
            School::whereIn('id', $request->school_ids)
                ->update(['is_active' => true]);

            return redirect()->back()
                ->with('success', count($request->school_ids) . ' schools activated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to activate schools: ' . $e->getMessage());
        }
    }

    public function bulkDeactivate(Request $request)
    {
        $request->validate([
            'school_ids' => 'required|array',
            'school_ids.*' => 'exists:schools,id'
        ]);

        try {
            School::whereIn('id', $request->school_ids)
                ->update(['is_active' => false]);

            return redirect()->back()
                ->with('success', count($request->school_ids) . ' schools deactivated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to deactivate schools: ' . $e->getMessage());
        }
    }
}
