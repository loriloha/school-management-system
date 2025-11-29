<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        // Validate credentials first
        $credentials = $request->only('email', 'password');

        // Check if user exists and credentials are valid
        $user = User::where('email', $credentials['email'])->first();

        if ($user && Hash::check($credentials['password'], $user->password)) {
            // Credentials are valid, check email verification
            if (!$user->hasVerifiedEmail()) {
                // Store user ID in session for resend verification
                $request->session()->put('verification_user_id', $user->id);
                $request->session()->put('verification_email', $user->email);

                return redirect()->route('login')
                    ->with('error', 'Please verify your email address before logging in.')
                    ->with('verification_required', true)
                    ->with('email', $user->email);
            }

            // Email is verified, proceed with normal authentication
            Auth::login($user, $request->boolean('remember'));
            $request->session()->regenerate();

            // Redirect based on user role
            return $this->redirectBasedOnRole($user);
        }

        // If we get here, credentials are invalid
        throw ValidationException::withMessages([
            'email' => trans('auth.failed'),
        ]);
    }

    /**
     * Redirect user based on their role
     */
    protected function redirectBasedOnRole(User $user): RedirectResponse
    {
        switch ($user->role) {
            case 'rammis_admin':
                return redirect()->intended(route('admin.dashboard', absolute: false));

            case 'school_admin':
                return redirect()->intended(route('school-admin.dashboard', absolute: false));

            // Add more roles as needed
            case 'teacher':
                return redirect()->intended(route('teacher.dashboard', absolute: false));

            case 'student':
                return redirect()->intended(route('student.dashboard', absolute: false));

             case 'parent_guardian':
                return redirect()->intended(route('guardian.dashboard', absolute: false));

            default:
                return redirect()->intended(route('student.dashboard', absolute: false));
        }
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
