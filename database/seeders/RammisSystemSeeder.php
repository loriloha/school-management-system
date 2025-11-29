<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use Faker\Factory;

class RammisSystemSeeder extends Seeder
{
    private $faker;
    private $schoolCounter = 0;

    public function run(): void
    {
        $this->faker = Factory::create();

        // Create Rammis Admin
        $this->createRammisAdmin();

        // Create 10 schools with their data (changed from 100 to 10)
        for ($i = 1; $i <= 10; $i++) {
            $schoolName = $this->generateSchoolName($i);
            $adminEmail = "admin{$i}@" . str_replace(' ', '', strtolower($schoolName)) . ".com";
            $this->createSchoolWithData($schoolName, $adminEmail, $i);

            // Show progress
            if ($i % 2 === 0) {
                $this->command->info("Created {$i} schools...");
            }
        }

        $this->command->info('Successfully seeded 10 schools with complete data!');
    }

    private function createRammisAdmin()
    {
        DB::table('users')->insert([
            'first_name' => 'Rammis',
            'last_name' => 'Administrator',
            'email' => 'admin@rammisbank.com',
            'phone' => '+255123456789',
            'gender' => 'male',
            'address' => 'Rammis Headquarters, Dar es Salaam',
            'profile_img' => null,
            'role' => 'rammis_admin',
            'is_active' => true,
            'school_id' => null,
            'permissions' => json_encode(['*']),
            'username' => 'rammisadmin',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'remember_token' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function generateSchoolName($index)
    {
        $prefixes = ['New', 'Great', 'Bright', 'Future', 'Global', 'International', 'Modern', 'Elite', 'Premium', 'Advanced'];
        $names = ['Academy', 'School', 'High School', 'College', 'Institute', 'Learning Center', 'Education Center', 'Campus'];
        $locations = ['Addis Ababa', 'Dire Dawa', 'Hawassa', 'Bahir Dar', 'Mekele', 'Jimma', 'Gondar', 'Adama', 'Arba Minch'];

        $prefix = $prefixes[array_rand($prefixes)];
        $name = $names[array_rand($names)];
        $location = $locations[array_rand($locations)];

        return "{$prefix} {$name} of {$location}";
    }

    private function createSchoolWithData($schoolName, $adminEmail, $index)
    {
        $this->schoolCounter++;
        $schoolCode = 'SCH' . str_pad($index, 3, '0', STR_PAD_LEFT);

        // Extract location from school name safely
        $location = 'Addis Ababa'; // default
        $nameParts = explode(' of ', $schoolName);
        if (count($nameParts) > 1) {
            $location = end($nameParts);
        }

        // Create School
        $schoolId = DB::table('schools')->insertGetId([
            'code' => $schoolCode,
            'name' => $schoolName,
            'address' => $this->faker->streetAddress . ', ' . $location,
            'phone' => '+251' . $this->faker->numerify('1########'),
            'email' => $this->faker->companyEmail,
            'type' => $this->faker->randomElement(['public', 'private', 'international']),
            'level' => $this->faker->randomElement(['primary', 'secondary', 'both']),
            'max_students' => $this->faker->numberBetween(500, 2000),
            'logo_path' => null,
            'website' => 'www.' . strtolower(str_replace(' ', '', $schoolName)) . '.com',
            'description' => $this->faker->paragraph(3),
            'is_active' => $this->faker->boolean(90), // 90% chance of being active
            'establishment_date' => $this->faker->dateTimeBetween('-20 years', '-1 year')->format('Y-m-d'),
            'academic_settings' => json_encode([
                'grading_system' => $this->faker->randomElement(['percentage', 'gpa', 'letter']),
                'attendance_required' => $this->faker->numberBetween(70, 85)
            ]),
            'fee_settings' => json_encode([
                'late_fee_percentage' => $this->faker->numberBetween(2, 10),
                'discount_early_payment' => $this->faker->numberBetween(1, 5)
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create Academic Year
        $academicYearId = DB::table('academic_years')->insertGetId([
            'school_id' => $schoolId,
            'year_name' => '2024-2025',
            'start_date' => '2024-09-01',
            'end_date' => '2025-06-30',
            'is_current' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create School Admin
        $schoolAdminId = $this->createUser([
            'first_name' => $this->faker->firstName,
            'last_name' => $this->faker->lastName,
            'email' => $adminEmail,
            'role' => 'school_admin',
            'school_id' => $schoolId,
            'username' => $schoolCode . 'admin',
        ]);

        // Create Teachers (5-8 per school to avoid too much data)
        $teacherCount = $this->faker->numberBetween(5, 8);
        $teacherIds = [];

        for ($i = 1; $i <= $teacherCount; $i++) {
            $teacherId = $this->createTeacher($schoolId, $schoolCode, $i);
            $teacherIds[] = $teacherId;
        }

        // Create Subjects
        $subjects = $this->createSubjects($schoolId);

        // Create Classes (3-6 per school)
        $classCount = $this->faker->numberBetween(3, 6);
        $classIds = $this->createClasses($schoolId, $classCount);

        // Create Periods
        $periodIds = $this->createPeriods($schoolId);

        // Assign Teachers to Classes and Subjects
        $this->assignTeachersToClasses($teacherIds, $classIds);
        $this->assignTeachersToSubjects($teacherIds, $subjects, $schoolId);

        // Create Timetable (fixed to avoid duplicate teacher slots)
        $this->createTimetable($classIds, $subjects, $teacherIds, $periodIds);

        // Create Students and Guardians (15-30 per school)
        $studentCount = $this->faker->numberBetween(15, 30);
        $this->createStudentsAndGuardians($schoolId, $classIds, $schoolCode, $studentCount);

        // Create additional staff
        $this->createAdditionalStaff($schoolId, $schoolName, $schoolCode);

        // Create sample data for other tables
        $this->createSampleData($schoolId, $classIds, $subjects, $teacherIds);

        return $schoolId;
    }

    private function createTeacher($schoolId, $schoolCode, $index)
    {
        $qualifications = ['diploma', 'bachelors', 'masters', 'phd', 'certificate'];
        $specializations = ['Mathematics', 'Science', 'English', 'History', 'Physics', 'Chemistry', 'Biology', 'Geography', 'Computer Science', 'Art', 'Music'];

        $teacherUserId = $this->createUser([
            'first_name' => $this->faker->firstName,
            'last_name' => $this->faker->lastName,
            'email' => $this->faker->unique()->safeEmail,
            'role' => 'teacher',
            'school_id' => $schoolId,
            'username' => $schoolCode . 'teacher' . $index,
        ]);

        return DB::table('teachers')->insertGetId([
            'user_id' => $teacherUserId,
            'school_id' => $schoolId,
            'employee_id' => 'EMP' . $schoolId . str_pad($index, 4, '0', STR_PAD_LEFT),
            'qualification' => $qualifications[array_rand($qualifications)],
            'specialization' => $specializations[array_rand($specializations)],
            'years_of_experience' => $this->faker->numberBetween(1, 20),
            'joining_date' => $this->faker->dateTimeBetween('-10 years', 'now')->format('Y-m-d'),
            'employment_type' => $this->faker->randomElement(['full_time', 'part_time', 'contract']),
            'salary' => $this->faker->numberBetween(5000, 20000),
            'status' => $this->faker->randomElement(['active', 'active', 'active', 'on_leave']), // Mostly active
            'notes' => $this->faker->sentence(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createSubjects($schoolId)
    {
        $subjects = [
            ['Mathematics', 'MATH'],
            ['English Language', 'ENG'],
            ['Science', 'SCI'],
            ['History', 'HIST'],
            ['Geography', 'GEO'],
            ['Physics', 'PHY'],
            ['Chemistry', 'CHEM'],
            ['Biology', 'BIO'],
            ['Computer Science', 'COMP'],
            ['Art', 'ART'],
            ['Music', 'MUS'],
            ['Physical Education', 'PE']
        ];

        $subjectIds = [];
        foreach ($subjects as $subject) {
            $subjectIds[] = DB::table('subjects')->insertGetId([
                'school_id' => $schoolId,
                'name' => $subject[0],
                'code' => $subject[1],
                'description' => $this->faker->sentence(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $subjectIds;
    }

    private function createClasses($schoolId, $classCount)
    {
        $grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        $sections = ['A', 'B', 'C', 'D'];

        $classIds = [];
        for ($i = 1; $i <= $classCount; $i++) {
            $grade = $grades[array_rand($grades)];
            $section = $sections[array_rand($sections)];

            $classIds[] = DB::table('classes')->insertGetId([
                'school_id' => $schoolId,
                'name' => "Grade {$grade}{$section}",
                'section' => $section,
                'capacity' => $this->faker->numberBetween(25, 40),
                'academic_year' => '2024-2025',
                'description' => "Grade {$grade} - Section {$section}",
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $classIds;
    }

    private function createPeriods($schoolId)
    {
        $periods = [
            [1, '08:00:00', '08:45:00', 'First Period'],
            [2, '08:45:00', '09:30:00', 'Second Period'],
            [3, '09:30:00', '10:15:00', 'Third Period'],
            [4, '10:15:00', '10:30:00', 'Break', 'break'],
            [5, '10:30:00', '11:15:00', 'Fourth Period'],
            [6, '11:15:00', '12:00:00', 'Fifth Period'],
            [7, '12:00:00', '13:00:00', 'Lunch', 'lunch'],
            [8, '13:00:00', '13:45:00', 'Sixth Period'],
            [9, '13:45:00', '14:30:00', 'Seventh Period'],
        ];

        $periodIds = [];
        foreach ($periods as $period) {
            $periodIds[] = DB::table('periods')->insertGetId([
                'school_id' => $schoolId,
                'period_number' => $period[0],
                'start_time' => $period[1],
                'end_time' => $period[2],
                'name' => $period[3],
                'type' => $period[4] ?? 'class',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $periodIds;
    }

    private function assignTeachersToClasses($teacherIds, $classIds)
    {
        // Ensure every class has at least one teacher
        foreach ($classIds as $index => $classId) {
            // Use modulo to cycle through teachers if there are more classes than teachers
            $teacherIndex = $index % count($teacherIds);
            $teacherId = $teacherIds[$teacherIndex];

            DB::table('class_teacher')->insert([
                'class_id' => $classId,
                'teacher_id' => $teacherId,
                'role' => $index === 0 ? 'homeroom' : 'subject_teacher',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function assignTeachersToSubjects($teacherIds, $subjects, $schoolId)
    {
        $proficiencyLevels = ['beginner', 'intermediate', 'advanced', 'expert'];

        foreach ($teacherIds as $teacherId) {
            // Each teacher teaches 2-3 subjects
            $subjectCount = $this->faker->numberBetween(2, 3);
            $randomSubjects = $this->faker->randomElements($subjects, $subjectCount);

            foreach ($randomSubjects as $subjectId) {
                DB::table('teacher_subject')->insert([
                    'teacher_id' => $teacherId,
                    'subject_id' => $subjectId,
                    'school_id' => $schoolId,
                    'proficiency_level' => $proficiencyLevels[array_rand($proficiencyLevels)],
                    'years_experience' => $this->faker->numberBetween(1, 10),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    private function createTimetable($classIds, $subjects, $teacherIds, $periodIds)
    {
        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
        $rooms = ['Room 101', 'Room 102', 'Room 103', 'Lab 1', 'Lab 2', 'Art Room', 'Music Room'];

        // Track teacher schedules to avoid conflicts
        $teacherSchedules = [];

        foreach ($classIds as $classId) {
            $dayCount = $this->faker->numberBetween(2, 3);
            $randomDays = $this->faker->randomElements($days, $dayCount);

            foreach ($randomDays as $day) {
                $periodCount = $this->faker->numberBetween(2, 4);
                $randomPeriods = $this->faker->randomElements($periodIds, $periodCount);

                foreach ($randomPeriods as $periodId) {
                    // Find available teacher for this slot
                    $availableTeacher = $this->findAvailableTeacher($teacherIds, $teacherSchedules, $day, $periodId);

                    if ($availableTeacher) {
                        // Mark this teacher as busy for this slot
                        $teacherSchedules[$availableTeacher][$day][$periodId] = true;

                        DB::table('timetables')->insert([
                            'class_id' => $classId,
                            'subject_id' => $subjects[array_rand($subjects)],
                            'teacher_id' => $availableTeacher,
                            'period_id' => $periodId,
                            'day' => $day,
                            'room' => $rooms[array_rand($rooms)],
                            'is_active' => true,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                }
            }
        }
    }

    private function findAvailableTeacher($teacherIds, &$teacherSchedules, $day, $periodId)
    {
        // Initialize teacher schedules if not set
        foreach ($teacherIds as $teacherId) {
            if (!isset($teacherSchedules[$teacherId])) {
                $teacherSchedules[$teacherId] = [];
            }
            if (!isset($teacherSchedules[$teacherId][$day])) {
                $teacherSchedules[$teacherId][$day] = [];
            }
        }

        // Shuffle teachers to randomize selection
        $shuffledTeachers = $teacherIds;
        shuffle($shuffledTeachers);

        // Find first available teacher
        foreach ($shuffledTeachers as $teacherId) {
            if (!isset($teacherSchedules[$teacherId][$day][$periodId])) {
                return $teacherId;
            }
        }

        // If all teachers are busy, return null
        return null;
    }

    private function createStudentsAndGuardians($schoolId, $classIds, $schoolCode, $studentCount)
    {
        $bloodGroups = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];
        $occupations = ['Teacher', 'Doctor', 'Engineer', 'Business Owner', 'Farmer', 'Accountant', 'Nurse', 'Lawyer'];

        for ($i = 1; $i <= $studentCount; $i++) {
            // Create Student User
            $studentUserId = $this->createUser([
                'first_name' => $this->faker->firstName,
                'last_name' => $this->faker->lastName,
                'email' => 'student' . $schoolId . '_' . $i . '@example.com',
                'role' => 'student',
                'school_id' => $schoolId,
                'username' => $schoolCode . 'student' . $i,
            ]);

            // Create Student Record
            $studentId = DB::table('students')->insertGetId([
                'user_id' => $studentUserId,
                'school_id' => $schoolId,
                'class_id' => $classIds[array_rand($classIds)],
                'admission_number' => 'ADM' . $schoolId . str_pad($i, 4, '0', STR_PAD_LEFT),
                'birth_date' => $this->faker->dateTimeBetween('-18 years', '-6 years')->format('Y-m-d'),
                'grade_level' => $this->faker->numberBetween(1, 10),
                'health_info' => $this->faker->optional(0.3)->sentence(), // 30% chance to have health info
                'emergency_contact' => '+251' . $this->faker->numerify('9########'),
                'blood_group' => $bloodGroups[array_rand($bloodGroups)],
                'enrollment_date' => $this->faker->dateTimeBetween('-5 years', 'now')->format('Y-m-d'),
                'status' => $this->faker->randomElement(['active', 'active', 'active', 'inactive']), // Mostly active
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Create Guardian User (1 guardian per student to reduce data)
            $guardianUserId = $this->createUser([
                'first_name' => $this->faker->firstName,
                'last_name' => $this->faker->lastName,
                'email' => 'guardian' . $schoolId . '_' . $i . '@example.com',
                'role' => 'parent_guardian',
                'school_id' => $schoolId,
                'username' => $schoolCode . 'guardian' . $i,
            ]);

            // Create Guardian Record
            $guardianId = DB::table('guardians')->insertGetId([
                'user_id' => $guardianUserId,
                'occupation' => $occupations[array_rand($occupations)],
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Link Student and Guardian
            DB::table('student_guardian')->insert([
                'student_id' => $studentId,
                'guardian_id' => $guardianId,
                'relationship_to_student' => 'Parent',
                'is_primary' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function createAdditionalStaff($schoolId, $schoolName, $schoolCode)
    {
        $staffRoles = ['finance_officer', 'librarian', 'hr_officer'];

        foreach ($staffRoles as $role) {
            $this->createUser([
                'first_name' => $this->faker->firstName,
                'last_name' => $this->faker->lastName,
                'email' => $role . $schoolId . '@example.com',
                'role' => $role,
                'school_id' => $schoolId,
                'username' => $schoolCode . $role,
            ]);
        }
    }

    private function createSampleData($schoolId, $classIds, $subjects, $teacherIds)
    {
        // Create sample exams
        $examId = DB::table('exams')->insertGetId([
            'school_id' => $schoolId,
            'name' => 'Mid-Term Examination 2024',
            'date' => $this->faker->dateTimeBetween('+1 week', '+1 month')->format('Y-m-d'),
            'class_id' => $classIds[array_rand($classIds)],
            'description' => 'Mid-term examination covering all subjects',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create sample assignments (only 1 per class)
        foreach ($classIds as $classId) {
            // Get a teacher for this class - first try class_teacher, then fallback to random teacher
            $classTeacher = DB::table('class_teacher')->where('class_id', $classId)->first();

            if ($classTeacher) {
                $teacherId = $classTeacher->teacher_id;
            } else {
                // Fallback: use a random teacher from the school
                $teacherId = $teacherIds[array_rand($teacherIds)];
            }

            DB::table('assignments')->insert([
                'teacher_id' => $teacherId,
                'class_id' => $classId,
                'subject_id' => $subjects[array_rand($subjects)],
                'title' => $this->faker->sentence(6),
                'description' => $this->faker->paragraph(3),
                'instructions' => $this->faker->optional()->paragraph(2),
                'total_marks' => $this->faker->numberBetween(50, 100),
                'due_date' => $this->faker->dateTimeBetween('+1 week', '+1 month'),
                'status' => $this->faker->randomElement(['draft', 'published']),
                'attachments' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function createUser($userData)
    {
        static $phoneCounter = 700000000;

        return DB::table('users')->insertGetId([
            'first_name' => $userData['first_name'],
            'last_name' => $userData['last_name'],
            'email' => $userData['email'],
            'phone' => '+251' . $phoneCounter++,
            'gender' => $this->faker->randomElement(['male', 'female']),
            'address' => $this->faker->address,
            'profile_img' => null,
            'role' => $userData['role'],
            'is_active' => true,
            'school_id' => $userData['school_id'] ?? null,
            'permissions' => json_encode([]),
            'username' => $userData['username'],
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'remember_token' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
