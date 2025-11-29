<?php

namespace Database\Seeders;

use App\Models\Classes;
use App\Models\School;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ClassSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('class_subject')->truncate();
        DB::table('class_teacher')->truncate();
        DB::table('classes')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $schools = School::all();
        if ($schools->isEmpty()) {
            $this->command->info('No schools found. Please run SchoolSeeder first.');
            return;
        }

        $academicYear = '2024-2025';

        foreach ($schools as $school) {
            $this->command->info("Creating classes for school: {$school->name}");

            // Get teachers and subjects for this school
            $teachers = Teacher::where('school_id', $school->id)->with('user')->get();
            $subjects = Subject::where('school_id', $school->id)->get();

            if ($teachers->isEmpty() || $subjects->isEmpty()) {
                $this->command->info("No teachers or subjects found for school: {$school->name}");
                continue;
            }

            $classes = $this->getClassStructure();

            foreach ($classes as $classData) {
                $class = Classes::create([
                    'school_id' => $school->id,
                    'name' => $classData['name'],
                    'section' => $classData['section'],
                    'academic_year' => $academicYear,
                    'capacity' => $classData['capacity'],
                    'description' => $classData['description'],
                ]);

                // Assign 1-3 random teachers to this class
                $classTeachers = $teachers->random(min(3, $teachers->count()));
                $teacherRoles = [];

                foreach ($classTeachers as $index => $teacher) {
                    $role = $index === 0 ? 'homeroom' : 'subject_teacher';
                    $teacherRoles[$teacher->id] = ['role' => $role];
                }

                $class->teachers()->sync($teacherRoles);

                // Assign 5-8 random subjects to this class
                $classSubjects = $subjects->random(min(8, $subjects->count()));
                $subjectAssignments = [];

                foreach ($classSubjects as $subject) {
                    $randomTeacher = $classTeachers->random();
                    $subjectAssignments[] = [
                        'class_id' => $class->id,
                        'subject_id' => $subject->id,
                        'teacher_id' => $randomTeacher->id,
                    ];
                }

                DB::table('class_subject')->insert($subjectAssignments);
            }

            $this->command->info("Created " . count($classes) . " classes for {$school->name}");
        }

        $this->command->info('Successfully created classes for all schools!');
    }

    private function getClassStructure(): array
    {
        return [
            // Primary School
            ['name' => 'Grade 1', 'section' => 'A', 'capacity' => 25, 'description' => 'First grade elementary class'],
            ['name' => 'Grade 1', 'section' => 'B', 'capacity' => 28, 'description' => 'First grade elementary class'],
            ['name' => 'Grade 2', 'section' => 'A', 'capacity' => 30, 'description' => 'Second grade class'],
            ['name' => 'Grade 3', 'section' => 'A', 'capacity' => 32, 'description' => 'Third grade class'],
            ['name' => 'Grade 4', 'section' => 'A', 'capacity' => 35, 'description' => 'Fourth grade class'],
            ['name' => 'Grade 5', 'section' => 'A', 'capacity' => 36, 'description' => 'Fifth grade class'],

            // Middle School
            ['name' => 'Grade 6', 'section' => 'A', 'capacity' => 38, 'description' => 'Sixth grade middle school'],
            ['name' => 'Grade 7', 'section' => 'A', 'capacity' => 40, 'description' => 'Seventh grade middle school'],
            ['name' => 'Grade 8', 'section' => 'A', 'capacity' => 42, 'description' => 'Eighth grade middle school'],

            // High School
            ['name' => 'Grade 9', 'section' => 'Science', 'capacity' => 35, 'description' => 'Ninth grade science stream'],
            ['name' => 'Grade 9', 'section' => 'Arts', 'capacity' => 30, 'description' => 'Ninth grade arts stream'],
            ['name' => 'Grade 10', 'section' => 'Science', 'capacity' => 32, 'description' => 'Tenth grade science stream'],
            ['name' => 'Grade 10', 'section' => 'Commerce', 'capacity' => 28, 'description' => 'Tenth grade commerce stream'],
        ];
    }
}
