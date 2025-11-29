<?php

namespace App\Http\Controllers\School\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function edit(Request $request)
    {
        return Inertia::render('School/Admin/Profile/Edit', [
            'user' => $request->user()->load('school'),
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'gender' => 'required|in:male,female',
            'address' => 'nullable|string|max:500',
            'profile_img' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
        ]);

        // Handle profile image upload
        $profileImagePath = $user->profile_img;
        if ($request->hasFile('profile_img')) {
            // Delete old image if exists
            if ($profileImagePath && Storage::disk('public')->exists($profileImagePath)) {
                Storage::disk('public')->delete($profileImagePath);
            }
            // Store new image
            $profileImagePath = $request->file('profile_img')->store('profile-images', 'public');
        }

        // Update user
        $user->update([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'gender' => $request->gender,
            'address' => $request->address,
            'profile_img' => $profileImagePath,
        ]);

        return redirect()->route('school-admin.profile.edit')
            ->with('success', 'Profile updated successfully.');
    }
}
