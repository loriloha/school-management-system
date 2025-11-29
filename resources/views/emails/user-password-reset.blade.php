
<x-mail::message>
# Password Reset Notification

Hello {{ $user->name }},

Your password for the Rammis School Management System has been reset by an administrator.

**Your temporary password is:** {{ $temporaryPassword }}

<x-mail::button :url="$loginUrl">
Login to System
</x-mail::button>

Please log in using this temporary password and change your password immediately for security reasons.

**Security Tips:**
- Change your password after first login
- Use a strong, unique password
- Never share your password with anyone

If you did not request this password reset, please contact your system administrator immediately.

Thanks,<br>
Rammis School Management System Team
</x-mail::message>
