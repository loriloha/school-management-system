<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;
use App\Mail\UserPasswordResetMail;
use Illuminate\Auth\Events\Registered; // Add this import

class UserPasswordController extends Controller
{
    public function reset(Request $request, User $user)
    {
        $request->validate([
            'send_email' => 'boolean'
        ]);

        try {
            // Generate a temporary password
            $temporaryPassword = Str::random(12);

            // Update user password
            $user->update([
                'password' => Hash::make($temporaryPassword)
            ]);

            // If user hasn't verified email, send verification email
            if (!$user->hasVerifiedEmail()) {
                event(new Registered($user));
            }

            // Send email notification if requested
            if ($request->boolean('send_email')) {
                Mail::to($user->email)->send(new UserPasswordResetMail($user, $temporaryPassword));
            }

            // Return Inertia response with flash message
            return redirect()->back()->with('success',
                $request->boolean('send_email')
                    ? "Password reset successfully and email sent to {$user->first_name}. " . (!$user->hasVerifiedEmail() ? "Verification email has also been sent." : "")
                    : "Password reset successfully for {$user->first_name}. Temporary password: {$temporaryPassword}" . (!$user->hasVerifiedEmail() ? " (User needs to verify email)" : "")
            );

        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to reset password: ' . $e->getMessage());
        }
    }

    public function bulkReset(Request $request)
    {
        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
            'send_email' => 'boolean'
        ]);

        try {
            $results = [];
            $userNames = [];

            foreach ($request->user_ids as $userId) {
                $user = User::find($userId);
                $temporaryPassword = Str::random(12);

                $user->update([
                    'password' => Hash::make($temporaryPassword)
                ]);

                // If user hasn't verified email, send verification email
                if (!$user->hasVerifiedEmail()) {
                    event(new Registered($user));
                }

                if ($request->boolean('send_email')) {
                    Mail::to($user->email)->send(new UserPasswordResetMail($user, $temporaryPassword));
                }

                $userNames[] = $user->first_name;
                $results[] = [
                    'user_id' => $user->id,
                    'user_name' => $user->first_name,
                    'email_sent' => $request->boolean('send_email'),
                    'temporary_password' => $request->boolean('send_email') ? null : $temporaryPassword,
                    'needs_verification' => !$user->hasVerifiedEmail()
                ];
            }

            $userCount = count($request->user_ids);
            $userList = implode(', ', $userNames);

            $verificationMessage = "";
            $unverifiedCount = count(array_filter($results, function($result) {
                return $result['needs_verification'];
            }));
            
            if ($unverifiedCount > 0) {
                $verificationMessage = " {$unverifiedCount} user(s) need email verification.";
            }

            // Return Inertia response with flash message
            return redirect()->back()->with(
                'success',
                $request->boolean('send_email')
                    ? "Passwords reset and emails sent to {$userCount} users: {$userList}.{$verificationMessage}"
                    : "Passwords reset for {$userCount} users: {$userList}.{$verificationMessage}"
            );

        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to reset passwords: ' . $e->getMessage());
        }
    }
}