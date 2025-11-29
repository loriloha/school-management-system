<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\EmailVerificationRequest;
use App\Services\EmailVerificationService;
use App\Traits\HandlesEmailVerification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use Illuminate\Auth\Events\Verified;

class VerifyEmailController extends Controller
{
    use HandlesEmailVerification;

    protected EmailVerificationService $emailVerificationService;

    public function __construct()
    {
        $this->emailVerificationService = new EmailVerificationService();
    }
    // In VerifyEmailController.php - add more debugging
public function __invoke(Request $request): RedirectResponse
{
    Log::info("=== VERIFYEMAILCONTROLLER INVOKED ===", [
        'full_url' => $request->fullUrl(),
        'route_parameters' => $request->route()->parameters(),
    ]);
    
    try {
        DB::beginTransaction();
        Log::info("Transaction started");

        $user = null;
        
        // Extract from regular request
        $id = $request->route('id');
        $hash = $request->route('hash');
        
        Log::info("Looking up user:", [
            'route_id' => $id,
            'route_hash' => $hash,
        ]);
        
        if (!$id) {
            throw new \Exception("User ID is missing from URL");
        }
        
        $user = User::find($id);
        
        if (!$user) {
            throw new \Exception("User not found with ID: {$id}");
        }
        
        // Manual hash verification
        $expectedHash = sha1($user->getEmailForVerification());
        
        if (!hash_equals($expectedHash, $hash)) {
            throw new \Exception("Hash verification failed");
        }

        Log::info("User before verification:", [
            'user_id' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
            'email_verified_at' => $user->email_verified_at,
            'has_custom_password' => $this->emailVerificationService->hasCustomPassword($user),
            'is_new_user' => $this->emailVerificationService->isNewUser($user)
        ]);

        if ($user->hasVerifiedEmail()) {
            Log::info("Email already verified");
            DB::commit();
            return redirect()->route('login')->with('status', config('email_verification.messages.already_verified'));
        }

        Log::info("Marking email as verified...");
        
        // ✅ FIX: Store whether this was a new user BEFORE verification
        $wasNewUser = $this->emailVerificationService->isNewUser($user);
        Log::info("Was new user before verification:", ['was_new_user' => $wasNewUser]);
        
        $user->markEmailAsVerified();
        event(new Verified($user));
        
        // Double check after fulfillment
        $user->refresh();
        Log::info("User after fulfillment and refresh:", [
            'user_id' => $user->id,
            'email_verified_at' => $user->email_verified_at,
            'has_custom_password' => $this->emailVerificationService->hasCustomPassword($user),
            'was_new_user' => $wasNewUser // ✅ This should still be true from before verification
        ]);

        DB::commit();
        Log::info("Transaction committed");

        if (!$user->hasVerifiedEmail()) {
            Log::error("EMAIL VERIFICATION FAILED - still not verified after fulfillment");
            return redirect()->route('login')->with('error', config('email_verification.messages.verification_failed'));
        }

        // ✅ FIX: Pass the $wasNewUser that was calculated BEFORE verification
        Log::info("Calling handleEmailVerificationRedirect...");
        return $this->handleEmailVerificationRedirect($user, $request, $wasNewUser);

    } catch (\Exception $e) {
        DB::rollBack();
        Log::error("Email verification failed with exception:", [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        
        return redirect()->route('login')->with('error', 'Email verification failed: ' . $e->getMessage());
    }
}

}