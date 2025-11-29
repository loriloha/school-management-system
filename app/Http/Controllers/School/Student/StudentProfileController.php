<?php

namespace App\Http\Controllers\School\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;

class StudentProfileController extends Controller
{
    public function edit()
    {
        return inertia('School/Student/Profile/Edit', [
            'user' => Auth::user()->load('student'),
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
        ]);

        if ($request->hasFile('profile_img')) {
            if ($user->profile_img) {
                Storage::delete($user->profile_img);
            }
            $validated['profile_img'] = $request->file('profile_img')->store('profile-images', 'public');
        }

        $user->update($validated);

        return redirect()->route('student.profile.edit')->with('success', 'Profile updated successfully.');
    }
}
