<?php

namespace Database\Seeders;

use App\Models\Teacher;
use App\Models\User;
use App\Models\School;
use App\Models\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class TeacherSeeder extends Seeder
{
    private $faker;

    public function run(): void
    {
        $this->faker = Faker::create();

        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('teacher_subject')->truncate();
        DB::table('teachers')->truncate();
        DB::table('users')->where('role', 'teacher')->delete();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $schools = School::all();
        if ($schools->isEmpty()) {
            $this->command->info('No schools found. Please run SchoolSeeder first.');
            return;
        }

        $qualifications = ['diploma', 'bachelors', 'masters', 'phd', 'certificate'];
        $employmentTypes = ['full_time', 'part_time', 'contract', 'substitute'];
        $statuses = ['active', 'active', 'active', 'active', 'inactive', 'on_leave'];
        $proficiencyLevels = ['beginner', 'intermediate', 'advanced', 'expert'];

        $ethiopianFirstNames = [
            'Abebe', 'Alemu', 'Almaz', 'Aster', 'Bereket', 'Birhanu', 'Dawit', 'Eden', 'Elsabet', 'Fasika',
            'Feven', 'Girma', 'Hana', 'Helen', 'Kebede', 'Kidist', 'Lulit', 'Marta', 'Mesfin', 'Mulu',
        ];

        $ethiopianLastNames = [
            'Tesfaye', 'Girma', 'Kebede', 'Mulugeta', 'Hailu', 'Tadesse', 'Worku', 'Mohammed', 'Ali', 'Hassen',
        ];

        foreach ($schools as $school) {
            $numberOfTeachers = $this->faker->numberBetween(15, 25);
            $teachersCreated = 0;

            // Get subjects for this school
            $schoolSubjects = Subject::where('school_id', $school->id)->get();
            if ($schoolSubjects->isEmpty()) {
                $this->command->info("No subjects found for school: {$school->name}. Please run SubjectSeeder first.");
                continue;
            }

            for ($i = 0; $i < $numberOfTeachers; $i++) {
                DB::transaction(function () use ($school, $qualifications, $employmentTypes, $statuses, $schoolSubjects, $i, $ethiopianFirstNames, $ethiopianLastNames, $proficiencyLevels, &$teachersCreated) {

                    $teacherFirstName = $ethiopianFirstNames[array_rand($ethiopianFirstNames)];
                    $teacherLastName = $ethiopianLastNames[array_rand($ethiopianLastNames)];
                    $employeeId = 'TCH' . $school->id . str_pad($i + 1, 4, '0', STR_PAD_LEFT);

                    // Create unique username
                    $baseUsername = strtolower($teacherFirstName . '.' . $teacherLastName . $i);
                    $username = $baseUsername;
                    $counter = 1;
                    while (User::where('username', $username)->exists()) {
                        $username = $baseUsername . $counter;
                        $counter++;
                    }

                    // Create user
                    $teacherUser = User::create([
                        'first_name' => $teacherFirstName,
                        'last_name' => $teacherLastName,
                        'email' => strtolower($teacherFirstName . '.' . $teacherLastName . $i . '@' . $school->code . '.edu.et'),
                        'phone' => '+251 ' . $this->faker->numerify('9# ### ####'),
                        'gender' => $this->faker->randomElement(['male', 'female']),
                        'address' => $this->faker->streetAddress . ', ' . $this->faker->city . ', Ethiopia',
                        'role' => 'teacher',
                        'school_id' => $school->id,
                        'username' => $username,
                        'password' => Hash::make('password'),
                        'is_active' => true,
                        'email_verified_at' => now(),
                    ]);

                    // Create teacher record
                    $joiningDate = $this->faker->dateTimeBetween('-10 years', '-1 month');
                    $yearsOfExperience = $this->faker->numberBetween(1, 30);

                    $teacher = Teacher::create([
                        'user_id' => $teacherUser->id,
                        'school_id' => $school->id,
                        'employee_id' => $employeeId,
                        'qualification' => $this->faker->randomElement($qualifications),
                        'specialization' => $this->faker->randomElement(['Mathematics', 'Science', 'Languages', 'Arts', 'Social Studies']),
                        'years_of_experience' => $yearsOfExperience,
                        'joining_date' => $joiningDate->format('Y-m-d'),
                        'employment_type' => $this->faker->randomElement($employmentTypes),
                        'salary' => $this->generateSalary($yearsOfExperience),
                        'status' => $this->faker->randomElement($statuses),
                    ]);

                    // Attach 1-3 random subjects
                    $subjectsForTeacher = $schoolSubjects->random($this->faker->numberBetween(1, 3));
                    foreach ($subjectsForTeacher as $subject) {
                        $teacher->subjects()->attach($subject->id, [
                            'school_id' => $school->id,
                            'proficiency_level' => $this->faker->randomElement($proficiencyLevels),
                            'years_experience' => $this->faker->numberBetween(1, $yearsOfExperience),
                        ]);
                    }

                    $teachersCreated++;
                });
            }

            $this->command->info("Created {$teachersCreated} teachers for {$school->name}");
        }

        $this->command->info('Successfully created teachers for all schools!');
        $this->command->info('All teachers password: password');
    }

    private function generateSalary($experience): float
    {
        $baseSalary = 5000 + ($experience * 200);
        return round($baseSalary * (0.9 + (mt_rand(0, 20) / 100)), 2); // 10% variation
    }
}
