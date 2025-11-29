<?php

namespace Database\Seeders;

use App\Models\Student;
use App\Models\User;
use App\Models\School;
use App\Models\Classes;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class StudentSeeder extends Seeder
{
    private $faker;

    public function run(): void
    {
        $this->faker = Faker::create();

        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('students')->truncate();
        DB::table('users')->where('role', 'student')->delete();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $schools = School::all();
        if ($schools->isEmpty()) {
            $this->command->info('No schools found. Please run SchoolSeeder first.');
            return;
        }

        foreach ($schools as $school) {
            $this->command->info("Creating students for school: {$school->name}");

            // Get classes for this school
            $classes = Classes::where('school_id', $school->id)->get();
            if ($classes->isEmpty()) {
                $this->command->info("No classes found for school: {$school->name}. Please run ClassSeeder first.");
                continue;
            }

            $studentsPerClass = 20; // Adjust as needed
            $totalStudents = 0;

            foreach ($classes as $class) {
                for ($i = 0; $i < $studentsPerClass; $i++) {
                    DB::transaction(function () use ($school, $class, $i, &$totalStudents) {

                        $studentFirstName = $this->faker->firstName();
                        $studentLastName = $this->faker->lastName();
                        $admissionNumber = 'STU' . $school->id . str_pad($class->id, 3, '0', STR_PAD_LEFT) . str_pad($i + 1, 3, '0', STR_PAD_LEFT);

                        // Create unique username
                        $baseUsername = strtolower($studentFirstName . '.' . $studentLastName . $i);
                        $username = $baseUsername;
                        $counter = 1;
                        while (User::where('username', $username)->exists()) {
                            $username = $baseUsername . $counter;
                            $counter++;
                        }

                        // Create user
                        $studentUser = User::create([
                            'first_name' => $studentFirstName,
                            'last_name' => $studentLastName,
                            'email' => strtolower($studentFirstName . '.' . $studentLastName . $i . '@student.' . $school->code . '.edu.et'),
                            'phone' => '+251 ' . $this->faker->numerify('9# ### ####'),
                            'gender' => $this->faker->randomElement(['male', 'female']),
                            'address' => $this->faker->streetAddress . ', ' . $this->faker->city . ', Ethiopia',
                            'role' => 'student',
                            'school_id' => $school->id,
                            'username' => $username,
                            'password' => Hash::make('password'),
                            'is_active' => true,
                            'email_verified_at' => now(),
                        ]);

                        // Create student record
                        Student::create([
                            'user_id' => $studentUser->id,
                            'school_id' => $school->id,
                            'class_id' => $class->id,
                            'admission_number' => $admissionNumber,
                            'birth_date' => $this->faker->dateTimeBetween('-18 years', '-6 years')->format('Y-m-d'),
                            'grade_level' => $this->extractGradeLevel($class->name),
                            'health_info' => $this->faker->optional(0.3)->sentence(),
                            'emergency_contact' => '+251 ' . $this->faker->numerify('9# ### ####'),
                            'enrollment_date' => $this->faker->dateTimeBetween('-5 years', '-1 month')->format('Y-m-d'),
                            'status' => 'active',
                        ]);

                        $totalStudents++;
                    });
                }
            }

            $this->command->info("Created {$totalStudents} students for {$school->name}");
        }

        $this->command->info('Successfully created students for all schools!');
        $this->command->info('All students password: password');
    }

    private function extractGradeLevel($className): int
    {
        if (preg_match('/Grade (\d+)/', $className, $matches)) {
            return (int)$matches[1];
        }
        return 1; // Default grade level
    }
}
