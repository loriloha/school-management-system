<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Auth\Access\AuthorizationException;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class EmailVerificationRequest extends FormRequest
{
    private $verificationUser;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        Log::info("=== EMAIL VERIFICATION AUTHORIZATION STARTED ===");
        
        $id = $this->route('id');
        $hash = $this->route('hash');

        Log::info("Authorization parameters:", [
            'route_id' => $id,
            'route_hash' => $hash,
            'has_user' => $this->user() ? 'yes' : 'no'
        ]);

        $userToVerify = User::find($id);
        
        if (!$userToVerify) {
            Log::error("User not found for verification", ['user_id' => $id]);
            return false;
        }

        $expectedHash = sha1($userToVerify->getEmailForVerification());
        
        Log::info("Hash comparison:", [
            'expected_hash' => $expectedHash,
            'provided_hash' => $hash,
            'match' => hash_equals((string) $expectedHash, (string) $hash)
        ]);
        
        if (!hash_equals((string) $expectedHash, (string) $hash)) {
            Log::error("Hash mismatch for email verification");
            return false;
        }

        $this->setVerificationUser($userToVerify);

        Log::info("Authorization SUCCESSFUL");
        return true;
    }

    /**
     * Get the user for verification
     */
    public function getUserForVerification(): User
    {
        if ($this->verificationUser) {
            return $this->verificationUser;
        }
        
        $id = $this->route('id');
        $user = User::find($id);
        
        if ($user) {
            $this->setVerificationUser($user);
            return $user;
        }
        
        throw new AuthorizationException('User not found for verification.');
    }

    /**
     * Set the verification user
     */
    private function setVerificationUser(User $user): void
    {
        $this->verificationUser = $user;
    }

    public function rules(): array
    {
        return [];
    }

    /**
     * Fulfill the email verification request.
     */
    public function fulfill(): void
    {
        Log::info("=== FULFILL METHOD STARTED ===");
        
        $user = $this->getUserForVerification();
        
        Log::info("Before fulfillment:", [
            'user_id' => $user->id,
            'email' => $user->email,
            'email_verified_at' => $user->email_verified_at,
            'hasVerifiedEmail' => $user->hasVerifiedEmail()
        ]);

        if (!$user->hasVerifiedEmail()) {
            Log::info("Calling markEmailAsVerified...");
            
            // Test multiple approaches
            $result1 = $user->markEmailAsVerified();
            Log::info("markEmailAsVerified result:", ['result' => $result1]);
            
            // Alternative approach
            $user->email_verified_at = now();
            $result2 = $user->save();
            Log::info("Manual update result:", ['result' => $result2]);
            
            // Refresh and check
            $user->refresh();
            Log::info("After refresh:", [
                'email_verified_at' => $user->email_verified_at,
                'hasVerifiedEmail' => $user->hasVerifiedEmail()
            ]);

            event(new \Illuminate\Auth\Events\Verified($user));
            Log::info("Verified event fired");
        } else {
            Log::info("Email was already verified");
        }
        
        Log::info("=== FULFILL METHOD COMPLETED ===");
    }

    protected function failedAuthorization()
    {
        Log::error("Email verification failed authorization");
        throw new AuthorizationException('Invalid verification link.');
    }
}