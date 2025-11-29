<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Mail\CustomVerifyEmail; // Added correct import

class User extends Authenticatable implements MustVerifyEmail
{
    use HasFactory, Notifiable;

    // REMOVED: protected $primaryKey = 'user_id'; - Now uses default 'id'

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'gender',
        'address',
        'profile_img',
        'role',
        'username',
        'password',
        'is_active',
        'school_id',
        'permissions', // Added from migration
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'permissions' => 'array', // Added from migration
        ];
    }

    /**
     * Get the email address that should be used for verification.
     */
    public function getEmailForVerification(): string
    {
        return $this->email;
    }

    /**
     * Mark the email address as verified.
     */
    public function markEmailAsVerified(): bool
    {
        // This should work with the default implementation
        return $this->forceFill([
            'email_verified_at' => $this->freshTimestamp(),
        ])->save();
    }

    /**
     * Determine if the user has verified their email address.
     */
    public function hasVerifiedEmail(): bool
    {
        return !is_null($this->email_verified_at);
    }

    /**
     * Send the email verification notification.
     */
    public function sendEmailVerificationNotification(): void
    {
        $this->notify(new CustomVerifyEmail); // Fixed: Using correct class
    }

    /**
     * Get the user's full name
     */
    // public function getFullNameAttribute(): string
    // {
    //     return trim($this->first_name . ' ' . $this->last_name);
    // }

    /**
     * Check if user is a new user (has default password and never verified)
     */
    public function isNewUser(): bool
    {
        return is_null($this->email_verified_at) && 
               \Illuminate\Support\Facades\Hash::check('password', $this->password);
    }

    /**
     * Check if user has custom password
     */
    public function hasCustomPassword(): bool
    {
        return !\Illuminate\Support\Facades\Hash::check('password', $this->password);
    }
// In User.php - update the updateEmail method
public function updateEmail($newEmail)
{
    \Illuminate\Support\Facades\Log::info("=== updateEmail METHOD CALLED ===", [
        'user_id' => $this->id,
        'old_email' => $this->email,
        'new_email' => $newEmail,
        'current_verified_at' => $this->email_verified_at,
        'called_by' => auth()->user() ? auth()->user()->email : 'system'
    ]);

    // Only proceed if email is actually changing
    if ($this->email !== $newEmail) {
        // Store the old values for debugging
        $oldEmail = $this->email;
        $oldVerifiedAt = $this->email_verified_at;
        
        // Update email and reset verification
        $this->email = $newEmail;
        $this->email_verified_at = null;

        \Illuminate\Support\Facades\Log::info("Before saving email change:", [
            'old_email' => $oldEmail,
            'new_email' => $this->email,
            'old_verified_at' => $oldVerifiedAt,
            'new_verified_at' => $this->email_verified_at
        ]);

        $result = $this->save();

        \Illuminate\Support\Facades\Log::info("After saving email change:", [
            'save_result' => $result,
            'email' => $this->email,
            'email_verified_at' => $this->email_verified_at,
            'user_still_exists' => (bool)User::find($this->id)
        ]);

        // Send verification notification to the new email
        \Illuminate\Support\Facades\Log::info("Sending verification notification to new email...");
        
        // Generate the verification URL with the CURRENT user ID and email
        $verificationUrl = \Illuminate\Support\Facades\URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(config('auth.verification.expire', 60)),
            [
                'id' => $this->id, // Use current user ID
                'hash' => sha1($this->email), // Use current email for hash
            ]
        );
        
        \Illuminate\Support\Facades\Log::info("Generated verification URL:", [
            'user_id_in_url' => $this->id,
            'email_hash_in_url' => sha1($this->email),
            'verification_url' => $verificationUrl
        ]);
        
        $this->sendEmailVerificationNotification();
        \Illuminate\Support\Facades\Log::info("Verification notification sent");

        return $this;
    }

    \Illuminate\Support\Facades\Log::info("Email not changed - no action taken");
    return $this;
}

    /**
     * Check if user needs email verification
     */
    public function needsEmailVerification(): bool
    {
        return is_null($this->email_verified_at);
    }

    // Updated Relationships (no custom key parameters needed)
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function teacher(): HasOne
    {
        return $this->hasOne(Teacher::class);
    }

    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
    }

    public function guardian(): HasOne
    {
        return $this->hasOne(Guardian::class);
    }

    public function taughtClasses(): HasMany
    {
        return $this->hasMany(Classes::class, 'teacher_id');
    }

    public function taughtSubjects(): HasMany
    {
        return $this->hasMany(Subject::class, 'teacher_id');
    }

    public function timetables(): HasMany
    {
        return $this->hasMany(Timetable::class, 'teacher_id');
    }

    public function recordedAttendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'recorded_by');
    }

    // Scopes
    public function scopeRammisAdmins($query)
    {
        return $query->where('role', 'rammis_admin');
    }

    public function scopeSchoolAdmins($query)
    {
        return $query->where('role', 'school_admin');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    // Helper Methods
    public function isRammisAdmin(): bool
    {
        return $this->role === 'rammis_admin';
    }

    public function isSchoolAdmin(): bool
    {
        return $this->role === 'school_admin';
    }

    public function isTeacher(): bool
    {
        return $this->role === 'teacher';
    }

    public function isStudent(): bool
    {
        return $this->role === 'student';
    }

    public function isParentGuardian(): bool
    {
        return $this->role === 'parent_guardian';
    }

    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->isRammisAdmin()) {
            return true;
        }

        // Check custom permissions from JSON field first
        if ($this->permissions && in_array($permission, $this->permissions)) {
            return true;
        }

        // Fall back to role-based permissions
        $rolePermissions = $this->getRolePermissions();
        return in_array($permission, $rolePermissions);
    }

    protected function getRolePermissions(): array
    {
        $permissions = [
            'rammis_admin' => ['manage_schools', 'manage_users', 'view_analytics', 'system_config'],
            'school_admin' => ['manage_students', 'manage_teachers', 'manage_classes', 'view_finance', 'school_config'],
            'teacher' => ['manage_attendance', 'enter_marks', 'create_assignments', 'view_students'],
            'finance_officer' => ['manage_fees', 'view_payments', 'generate_reports', 'fee_config'],
            'student' => ['view_grades', 'view_attendance', 'make_payments', 'view_assignments'],
            'parent_guardian' => ['view_children', 'make_payments', 'view_reports', 'view_attendance'],
            'librarian' => ['manage_books', 'manage_borrowings', 'library_reports'],
            'hr_officer' => ['manage_staff', 'view_payroll', 'leave_management'],
        ];

        return $permissions[$this->role] ?? [];
    }

    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    public function teacherClasses()
    {
        return $this->belongsToMany(Classes::class, 'class_teacher')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function teacherSubjects()
    {
        return $this->belongsToMany(Subject::class, 'class_subject')
            ->withPivot('class_id')
            ->withTimestamps();
    }
}