<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SetupPasswordController extends Controller
{
    /**
     * Display the password setup view.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        // Check if user is coming from email verification
        if (!$request->session()->has('setup_password_user_id')) {
            return redirect()->route('login')->with('error', 'Invalid password setup request.');
        }

        $userId = $request->session()->get('setup_password_user_id');
        $email = $request->session()->get('setup_password_email');

        $user = User::find($userId);
        if (!$user || !$user->hasVerifiedEmail()) {
            return redirect()->route('login')->with('error', 'User not found or email not verified.');
        }

        return Inertia::render('Auth/SetupPassword', [
            'email' => $email,
        ]);
    }

    /**
     * Handle the password setup request.
     */
    public function store(Request $request): RedirectResponse
    {
        // Validate session data
        if (!$request->session()->has('setup_password_user_id')) {
            throw ValidationException::withMessages([
                'password' => 'Invalid password setup session.',
            ]);
        }

        $userId = $request->session()->get('setup_password_user_id');
        $user = User::find($userId);

        if (!$user || !$user->hasVerifiedEmail()) {
            throw ValidationException::withMessages([
                'password' => 'User not found or email not verified.',
            ]);
        }

        // Validate password
        $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // Update user password
        $user->password = Hash::make($request->password);
        $user->save();

        // Clear session
        $request->session()->forget('setup_password_user_id');
        $request->session()->forget('setup_password_email');

        return redirect()->route('login')
            ->with('status', 'Password set successfully! You can now log in with your new password.');
    }
}