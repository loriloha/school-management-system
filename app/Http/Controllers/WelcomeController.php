<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\User;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\Payment;
use App\Models\Classes;
use App\Models\Subject;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class WelcomeController extends Controller
{
    public function index()
    {
        // Check if user is logged in and redirect based on role
        $user = Auth::user();

        if ($user) {
            return $this->redirectBasedOnRole($user);
        }

        // If no user is logged in, show the public welcome page with statistics
        return $this->showWelcomePage();
    }

    private function redirectBasedOnRole($user)
    {
        return match($user->role) {
            'school_admin' => redirect()->route('school-admin.dashboard'),
            'rammis_admin' => redirect()->route('admin.dashboard'),
            'teacher' => redirect()->route('teacher.dashboard'),
            'student' => redirect()->route('student.dashboard'),
            'parent_guardian' => redirect()->route('guardian.dashboard'),
            default => $this->handleUnknownRole($user)
        };
    }

    private function handleUnknownRole($user)
    {
        Auth::logout();
        return redirect('/')->with('error', 'Your account role is not recognized. Please contact support.');
    }

    private function showWelcomePage()
    {
        // Get real statistics from database
        $stats = [
            'active_schools' => School::where('is_active', true)->count(),
            'students_enrolled' => Student::count(),
            'total_teachers' => Teacher::where('status', 'active')->count(),
            'total_classes' => Classes::count(),
            'total_subjects' => Subject::count(),
            'success_rate' => $this->calculateSuccessRate(),
            'uptime' => '99.9%', // This might come from a monitoring service
            'total_revenue' => $this->calculateTotalRevenue(),
        ];

        // Get recent schools for display
        $recentSchools = School::where('is_active', true)
            ->withCount(['students', 'teachers'])
            ->orderBy('created_at', 'desc')
            ->take(6)
            ->get()
            ->map(function ($school) {
                return [
                    'id' => $school->id,
                    'name' => $school->name,
                    'type' => $school->type,
                    'level' => $school->level,
                    'students_count' => $school->students_count,
                    'teachers_count' => $school->teachers_count,
                    'establishment_year' => Carbon::parse($school->establishment_date)->year,
                    'is_active' => $school->is_active,
                ];
            });

        // Get school growth data for charts
        $schoolGrowthData = $this->getSchoolGrowthData();
        $studentGrowthData = $this->getStudentGrowthData();
        $paymentDistributionData = $this->getPaymentDistributionData();

        $paymentChannels = [
            [
                'provider' => "Rammis Bank Branch",
                'channels' => ["All Branch Locations"],
                'icon' => "building",
            ],
            [
                'provider' => "Rammis USSD",
                'channels' => ["*678#"],
                'icon' => "smartphone",
            ],
            [
                'provider' => "Rammis Mobile Banking",
                'channels' => ["Mobile App", "Web Portal"],
                'icon' => "mobile",
            ],
            [
                'provider' => "Rammis Internet Banking",
                'channels' => ["Online Portal"],
                'icon' => "globe",
            ],
        ];

        return Inertia::render('Welcome', [
            'stats' => $stats,
            'recentSchools' => $recentSchools,
            'paymentChannels' => $paymentChannels,
            'chartData' => [
                'schoolGrowth' => $schoolGrowthData,
                'studentGrowth' => $studentGrowthData,
                'paymentDistribution' => $paymentDistributionData,
            ],
        ]);
    }

    private function calculateSuccessRate()
    {
        // Calculate based on active students vs total students
        $totalStudents = Student::count();
        $activeStudents = Student::where('status', 'active')->count();

        if ($totalStudents > 0) {
            $successRate = ($activeStudents / $totalStudents) * 100;
            return round($successRate) . '%';
        }

        return '100%';
    }

    private function calculateTotalRevenue()
    {
        $totalRevenue = Payment::where('status', 'paid')->sum('amount_paid');
        return number_format($totalRevenue, 2);
    }

    private function getSchoolGrowthData()
    {
        $currentYear = date('Y');
        $schools = School::select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('COUNT(*) as count')
            )
            ->whereYear('created_at', $currentYear)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $monthlyData = array_fill(0, 12, 0);

        foreach ($schools as $school) {
            $monthlyData[$school->month - 1] = $school->count;
        }

        return [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'data' => $monthlyData,
            'total' => array_sum($monthlyData)
        ];
    }

    private function getStudentGrowthData()
    {
        $currentYear = date('Y');
        $students = Student::select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('COUNT(*) as count')
            )
            ->whereYear('created_at', $currentYear)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $monthlyData = array_fill(0, 12, 0);

        foreach ($students as $student) {
            $monthlyData[$student->month - 1] = $student->count;
        }

        return [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'data' => $monthlyData,
            'total' => array_sum($monthlyData)
        ];
    }

    private function getPaymentDistributionData()
    {
        $distribution = Payment::select('payment_method', DB::raw('COUNT(*) as count'))
            ->where('status', 'paid')
            ->groupBy('payment_method')
            ->get();

        $labels = [];
        $data = [];
        $colors = [
            'rgba(59, 130, 246, 0.8)',   // Blue
            'rgba(16, 185, 129, 0.8)',   // Green
            'rgba(245, 158, 11, 0.8)',   // Yellow
            'rgba(139, 92, 246, 0.8)',   // Purple
            'rgba(236, 72, 153, 0.8)',   // Pink
        ];

        foreach ($distribution as $index => $item) {
            $labels[] = ucfirst(str_replace('_', ' ', $item->payment_method));
            $data[] = $item->count;
        }

        return [
            'labels' => $labels,
            'data' => $data,
            'colors' => array_slice($colors, 0, count($labels))
        ];
    }

    // Additional method to get school type distribution
    public function getSchoolTypeDistribution()
    {
        $distribution = School::select('type', DB::raw('COUNT(*) as count'))
            ->groupBy('type')
            ->get();

        return [
            'labels' => $distribution->pluck('type')->map(function($type) {
                return ucfirst($type);
            })->toArray(),
            'data' => $distribution->pluck('count')->toArray(),
        ];
    }

    // Method to get active users count by role
    public function getUserDistribution()
    {
        $distribution = User::where('is_active', true)
            ->select('role', DB::raw('COUNT(*) as count'))
            ->groupBy('role')
            ->get();

        return [
            'labels' => $distribution->pluck('role')->map(function($role) {
                return ucfirst(str_replace('_', ' ', $role));
            })->toArray(),
            'data' => $distribution->pluck('count')->toArray(),
        ];
    }
}
