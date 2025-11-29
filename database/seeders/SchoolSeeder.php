<?php

namespace Database\Seeders;

use App\Models\School;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SchoolSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('schools')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $schools = [
            [
                'code' => 'SCH001',
                'name' => 'Greenwood International School',
                'address' => '123 Education Street, Addis Ababa, Ethiopia',
                'phone' => '+251 11 123 4567',
                'email' => 'info@greenwood.edu.et',
                'type' => 'private',
                'level' => 'both',
                'max_students' => 1500,
                'establishment_date' => '2010-01-15',
                'is_active' => true,
                'academic_settings' => json_encode(['grading_system' => 'percentage', 'language' => 'english']),
                'fee_settings' => json_encode(['payment_deadline' => 15, 'late_fee_percentage' => 5]),
            ],
            [
                'code' => 'SCH002',
                'name' => 'Sunrise Academy',
                'address' => '456 Learning Avenue, Addis Ababa, Ethiopia',
                'phone' => '+251 11 234 5678',
                'email' => 'admin@sunrise.edu.et',
                'type' => 'private',
                'level' => 'secondary',
                'max_students' => 800,
                'establishment_date' => '2015-03-20',
                'is_active' => true,
                'academic_settings' => json_encode(['grading_system' => 'gpa', 'language' => 'english']),
                'fee_settings' => json_encode(['payment_deadline' => 10, 'late_fee_percentage' => 3]),
            ],
        ];

        foreach ($schools as $school) {
            School::create($school);
        }

        $this->command->info('Schools seeded successfully!');
    }
}
