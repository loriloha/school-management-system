<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssignmentSubmission extends Model
{
    use HasFactory;

    protected $fillable = [
        'assignment_id',
        'student_id',
        'submission_text',
        'attachments',
        'submitted_at',
        'grade',
        'feedback',
        'graded_at',
        'graded_by',
        'status',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'graded_at' => 'datetime',
        'grade' => 'decimal:2',
        'attachments' => 'array',
    ];

    // Relationships
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(Assignment::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function gradedBy(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'graded_by');
    }

    // Helper Methods
    public function isGraded(): bool
    {
        return !is_null($this->grade);
    }

    public function isLate(): bool
    {
        return $this->submitted_at->gt($this->assignment->due_date);
    }

    public function getGradePercentageAttribute(): ?float
    {
        if (!$this->grade || !$this->assignment->total_marks) {
            return null;
        }

        return ($this->grade / $this->assignment->total_marks) * 100;
    }
}
