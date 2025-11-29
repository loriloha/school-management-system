<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\School;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(){
        $stats = [
            'total_schools' => School::count(),
            'total_users' => User::count(),
            'active_schools' => School::where('is_active', true)->count(),
            'recent_users' => User::with('school')
                ->where('role', 'school_admin')
                ->latest()
                ->take(5)
                ->get()
                ->map(function($user) {
                    return [
                        'id' => $user->id,
                        'name' => $user->first_name . ' ' . $user->last_name,
                        'email' => $user->email,
                        'role' => $user->role,
                        'is_active' => (bool)$user->is_active,
                        'school_name' => $user->school ? $user->school->name : 'No School',
                    ];
                }),

            // Chart Data
            'school_growth_data' => $this->getSchoolGrowthData(),
            'user_distribution_data' => $this->getUserDistributionData(),
            'monthly_users_data' => $this->getMonthlyUsersData(),
            'school_status_data' => $this->getSchoolStatusData(),
        ];

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats
        ]);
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
            'data' => $monthlyData
        ];
    }

    private function getUserDistributionData()
    {
        $distribution = User::select('role', DB::raw('COUNT(*) as count'))
            ->groupBy('role')
            ->get();

        $labels = [];
        $data = [];
        $colors = [
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
        ];

        foreach ($distribution as $index => $item) {
            $labels[] = ucfirst(str_replace('_', ' ', $item->role));
            $data[] = $item->count;
        }

        return [
            'labels' => $labels,
            'data' => $data,
            'colors' => array_slice($colors, 0, count($labels))
        ];
    }

    private function getMonthlyUsersData()
    {
        $currentYear = date('Y');
        $users = User::select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('COUNT(*) as count')
            )
            ->whereYear('created_at', $currentYear)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $monthlyData = array_fill(0, 12, 0);

        foreach ($users as $user) {
            $monthlyData[$user->month - 1] = $user->count;
        }

        return [
            'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'data' => $monthlyData
        ];
    }

    private function getSchoolStatusData()
    {
        $active = School::where('is_active', true)->count();
        $inactive = School::where('is_active', false)->count();
        $total = School::count();

        return [
            'labels' => ['Active', 'Inactive'],
            'data' => [$active, $inactive],
            'colors' => [
                'rgba(16, 185, 129, 0.8)',
                'rgba(239, 68, 68, 0.8)',
            ]
        ];
    }
}
