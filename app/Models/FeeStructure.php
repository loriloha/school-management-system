<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class FeeStructure extends Model
{
    use HasFactory;

    protected $fillable = [
    'fee_category_id',
    'class_id',
    'amount',
    'late_fee_percentage',
    'grace_period_days',
    'auto_generate_payments',
    'frequency',
    'due_date',
    'is_active'
];

    protected $casts = [
        'due_date' => 'date',
        'auto_generate_payments' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function feeCategory()
    {
        return $this->belongsTo(FeeCategory::class);
    }

    public function class()
    {
        return $this->belongsTo(Classes::class, 'class_id');
    }

    public function payments()
    {
        return $this->hasMany(Payment::class, 'fee_id');
    }

    public function calculateLateFee($dueDate)
    {
        $today = Carbon::today();
        $dueDate = Carbon::parse($dueDate);
        
        if ($today->lte($dueDate->copy()->addDays($this->grace_period_days))) {
            return 0;
        }

        return ($this->amount * $this->late_fee_percentage) / 100;
    }

    public function shouldGeneratePayment()
    {
        if (!$this->auto_generate_payments || !$this->is_active) {
            return false;
        }

        $lastPayment = $this->payments()
            ->where('is_auto_generated', true)
            ->orderBy('due_date', 'desc')
            ->first();

        if (!$lastPayment) {
            return true;
        }

        $nextDueDate = $this->calculateNextDueDate(Carbon::parse($lastPayment->due_date));
        return Carbon::today()->gte($nextDueDate);
    }

    public function calculateNextDueDate(Carbon $currentDueDate)
    {
        return match($this->frequency) {
            'monthly' => $currentDueDate->addMonth(),
            'quarterly' => $currentDueDate->addMonths(3),
            'yearly' => $currentDueDate->addYear(),
            default => $currentDueDate->addMonth(),
        };
    }
}