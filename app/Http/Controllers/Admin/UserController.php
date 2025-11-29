<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Illuminate\Validation\Rules;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Str;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        try {
            // Strictly only get school_admin users
            $users = User::with('school')
                ->where('role', 'school_admin') // Primary restriction
                ->when($request->input('search'), function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('first_name', 'like', "%{$search}%")
                          ->orWhere('last_name', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%");
                    });
                })
                ->latest()
                ->paginate(10)
                ->withQueryString();

            // Ensure filters is always an object, not an array
            $filters = $request->only(['search']);
            if (empty($filters)) {
                $filters = (object)[];
            }

            return Inertia::render('Admin/Users/Index', [
                'users' => $users,
                'filters' => $filters,
            ]);
            
        } catch (\Exception $e) {
            return Inertia::render('Admin/Users/Index', [
                'users' => [],
                'filters' => (object)[],
            ]);
        }
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $schools = School::where('is_active', true)->get();

        // Get current admins and format them properly
        $currentAdmins = User::where('role', 'school_admin')
            ->whereNotNull('school_id')
            ->with('school')
            ->get()
            ->mapWithKeys(function ($admin) {
                return [$admin->school_id => [
                    'id' => $admin->id,
                    'first_name' => $admin->first_name,
                    'last_name' => $admin->last_name,
                    'email' => $admin->email,
                    'school_id' => $admin->school_id,
                    'school' => $admin->school ? [
                        'id' => $admin->school->id,
                        'name' => $admin->school->name,
                        'code' => $admin->school->code,
                    ] : null
                ]];
            })->toArray();

        return Inertia::render('Admin/Users/Create', [
            'schools' => $schools,
            'currentAdmins' => $currentAdmins,
            'genders' => [
                'male' => 'Male',
                'female' => 'Female',
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'school_id' => 'required|exists:schools,id',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'gender' => 'required|in:male,female',
        ], [
            'school_id.required' => 'Please select a school.',
        ]);

        try {
            DB::beginTransaction();

            // Check if there's already an active admin for this school
            $currentAdmin = User::where('school_id', $request->school_id)
                ->where('role', 'school_admin')
                ->where('is_active', true)
                ->first();

            // Create the new user
            $user = User::create([
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'school_admin',
                'school_id' => $request->school_id,
                'phone' => $request->phone,
                'address' => $request->address,
                'gender' => $request->gender,
                'username' => $this->generateUsername($request->first_name, $request->last_name),
                'is_active' => true,
            ]);

            // Send email verification notification
            event(new Registered($user));

            // If there was a previous admin, deactivate them
            if ($currentAdmin) {
                $currentAdmin->update([
                    'is_active' => false,
                    'school_id' => null, // Remove school association
                ]);
            }

            DB::commit();

            $message = $currentAdmin 
                ? "New school admin assigned successfully. The previous admin {$currentAdmin->first_name} {$currentAdmin->last_name} has been deactivated. Verification email has been sent to the new admin."
                : "School admin assigned successfully. Verification email has been sent to the new admin.";

            return redirect()->route('admin.users.index')
                ->with('success', $message);

        } catch (\Exception $e) {
            DB::rollBack();
            
          
            
            return redirect()->back()
                ->with('error', 'Failed to assign school admin: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Generate a unique username
     */
    private function generateUsername($firstName, $lastName): string
    {
        $baseUsername = strtolower($firstName . '.' . $lastName);
        $username = $baseUsername;
        $counter = 1;

        // Check if username exists and append number if needed
        while (User::where('username', $username)->exists()) {
            $username = $baseUsername . $counter;
            $counter++;
        }

        return $username;
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        if ($user->role !== 'school_admin') {
            abort(404);
        }

        return Inertia::render('Admin/Users/Show', [
            'user' => $user->load('school'),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(User $user)
    {
        if ($user->role !== 'school_admin') {
            abort(404);
        }

        $schools = School::where('is_active', true)->get();

        return Inertia::render('Admin/Users/Edit', [
            'user' => $user->load('school'),
            'schools' => $schools,
            'genders' => [
                'male' => 'Male',
                'female' => 'Female',
            ]
        ]);
    }

    /**
 * Update the specified resource in storage.
 */
public function update(Request $request, User $user)
{
    if ($user->role !== 'school_admin') {
        abort(404);
    }

    if ($user->id === auth()->id()) {
        return redirect()->back()
            ->with('error', 'You cannot edit your own account from this page.');
    }

    \Illuminate\Support\Facades\Log::info("=== ADMIN UPDATING USER EMAIL ===", [
        'admin_id' => auth()->id(),
        'target_user_id' => $user->id,
        'current_email' => $user->email,
        'new_email' => $request->email,
        'current_verified_at' => $user->email_verified_at,
        'has_custom_password' => $user->hasCustomPassword()
    ]);

    $request->validate([
        'first_name' => 'required|string|max:255',
        'last_name' => 'required|string|max:255',
        'email' => [
            'required',
            'string',
            'email',
            'max:255',
            Rule::unique('users')->ignore($user->id)
        ],
        'school_id' => [
            'required',
            'exists:schools,id',
            Rule::unique('users')->where(function ($query) use ($user) {
                return $query->where('role', 'school_admin')
                             ->where('id', '!=', $user->id)
                             ->where('is_active', true);
            })->ignore($user->id)
        ],
        'phone' => 'nullable|string|max:20',
        'address' => 'nullable|string|max:500',
        'gender' => 'required|in:male,female',
        'is_active' => 'boolean',
    ], [
        'school_id.unique' => 'This school already has an active school admin assigned.',
    ]);

    try {
        DB::beginTransaction();

        // Check if email is changing
        $emailChanged = $user->email !== $request->email;

        // Check if we're changing schools and handle previous admin
        if ($user->school_id != $request->school_id) {
            $currentAdminForNewSchool = User::where('school_id', $request->school_id)
                ->where('role', 'school_admin')
                ->where('is_active', true)
                ->where('id', '!=', $user->id)
                ->first();

            if ($currentAdminForNewSchool) {
                $currentAdminForNewSchool->update([
                    'is_active' => false,
                    'school_id' => null,
                ]);
            }
        }

        // Handle email change with verification reset
        if ($emailChanged) {
            \Illuminate\Support\Facades\Log::info("Admin changing user email - using updateEmail method");
            
            // ✅ FIX: Store that this user has a custom password BEFORE calling updateEmail
            $hasCustomPassword = $user->hasCustomPassword();
            \Illuminate\Support\Facades\Log::info("User has custom password:", ['has_custom_password' => $hasCustomPassword]);
            
            // Use the User model's updateEmail method
            $user->updateEmail($request->email);
            
            // Update other fields
            $user->first_name = $request->first_name;
            $user->last_name = $request->last_name;
            $user->school_id = $request->school_id;
            $user->phone = $request->phone;
            $user->address = $request->address;
            $user->gender = $request->gender;
            $user->is_active = $request->is_active ?? true;
            $user->username = $this->generateUsername($request->first_name, $request->last_name);
            $user->save();

            DB::commit();

            \Illuminate\Support\Facades\Log::info("Admin successfully changed user email", [
                'user_id' => $user->id,
                'new_email' => $user->email,
                'has_custom_password' => $hasCustomPassword
            ]);

            return redirect()->route('admin.users.index')
                ->with('success', 'School admin updated successfully. Verification email has been sent to the new email address.');

        } else {
            \Illuminate\Support\Facades\Log::info("No email change - regular update");
            // No email change - regular update
            $user->update([
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'school_id' => $request->school_id,
                'phone' => $request->phone,
                'address' => $request->address,
                'gender' => $request->gender,
                'is_active' => $request->is_active ?? true,
                'username' => $this->generateUsername($request->first_name, $request->last_name),
            ]);

            DB::commit();

            return redirect()->route('admin.users.index')
                ->with('success', 'School admin updated successfully.');
        }

    } catch (\Exception $e) {
        DB::rollBack();
        \Illuminate\Support\Facades\Log::error("User update failed:", [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);
        
        return redirect()->back()
            ->with('error', 'Failed to update school admin: ' . $e->getMessage());
    }
}
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        if ($user->role !== 'school_admin') {
            abort(404);
        }

        if ($user->id === auth()->id()) {
            return redirect()->back()
                ->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'School admin deleted successfully.');
    }

    public function bulkActivate(Request $request)
    {
        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id'
        ]);

        try {
            User::whereIn('id', $request->user_ids)
                ->where('role', 'school_admin')
                ->update(['is_active' => true]);

            return redirect()->back()
                ->with('success', count($request->user_ids) . ' school admins activated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to activate school admins: ' . $e->getMessage());
        }
    }

    public function bulkDeactivate(Request $request)
    {
        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id'
        ]);

        $userIds = array_diff($request->user_ids, [auth()->id()]);

        if (empty($userIds)) {
            return redirect()->back()
                ->with('error', 'You cannot deactivate your own account.');
        }

        try {
            User::whereIn('id', $userIds)
                ->where('role', 'school_admin')
                ->update(['is_active' => false]);

            return redirect()->back()
                ->with('success', count($userIds) . ' school admins deactivated successfully.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to deactivate school admins: ' . $e->getMessage());
        }
    }

    public function bulkDelete(Request $request)
    {
        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id'
        ]);

        $userIds = array_diff($request->user_ids, [auth()->id()]);

        if (empty($userIds)) {
            return redirect()->back()
                ->with('error', 'You cannot delete your own account.');
        }

        try {
            User::whereIn('id', $userIds)
                ->where('role', 'school_admin')
                ->delete();

            return redirect()->back()
                ->with('success', count($userIds) . ' school admins deleted successfully.');

        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to delete school admins: ' . $e->getMessage());
        }
    }
}