<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
    'student_id',
    'fee_id',
    'invoice_number',
    'amount_paid',
    'late_fee_amount',
    'original_amount',
    'is_auto_generated',
    'generated_date',
    'payment_date',
    'payment_method',
    'transaction_id',
    'due_date',
    'status',
    'reconciliation_data'
];

    protected $casts = [
        'payment_date' => 'date',
        'due_date' => 'date',
        'generated_date' => 'date',
        'reconciliation_data' => 'array',
        'is_auto_generated' => 'boolean',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function feeStructure()
    {
        return $this->belongsTo(FeeStructure::class, 'fee_id');
    }

    public function calculateTotalDue()
    {
        $lateFee = $this->calculateLateFee();
        return $this->original_amount + $lateFee;
    }

    public function calculateLateFee()
    {
        if ($this->status === 'paid' || !$this->feeStructure) {
            return $this->late_fee_amount;
        }

        $today = Carbon::today();
        $dueDate = Carbon::parse($this->due_date);
        
        if ($today->lte($dueDate->copy()->addDays($this->feeStructure->grace_period_days))) {
            return 0;
        }

        return ($this->original_amount * $this->feeStructure->late_fee_percentage) / 100;
    }

    public function updateStatus()
    {
        $today = Carbon::today();
        $dueDate = Carbon::parse($this->due_date);

        if ($this->status === 'paid') {
            return;
        }

        if ($today->gt($dueDate)) {
            $this->status = 'overdue';
        } else {
            $this->status = 'pending';
        }

        // Update late fee amount
        $this->late_fee_amount = $this->calculateLateFee();
        $this->save();
    }
}