<?php

namespace App\Http\Controllers\School\Guardian;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class GuardianProfileController extends Controller
{
    public function edit()
    {
        $user = Auth::user();
        return inertia('School/Guardian/Profile/Edit', [
            'user' => $user->load(['guardian.students']),
            'flash' => [
                'success' => session('success'),
            ]
        ]);
    }

    public function update(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'profile_img' => 'nullable|image|max:2048',
            'current_password' => 'required_with:password',
            'password' => 'nullable|min:8|confirmed',
        ]);

        // Handle profile image upload
        if ($request->hasFile('profile_img')) {
            $path = $request->file('profile_img')->store('profile-images', 'public');
            $validated['profile_img'] = $path;
        }

        // Check if password is being updated
        if ($request->filled('password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                return back()->withErrors(['current_password' => 'The current password is incorrect.']);
            }
            $validated['password'] = Hash::make($request->password);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        return redirect()->route('guardian.profile.edit')->with('success', 'Profile updated successfully.');
    }
}
