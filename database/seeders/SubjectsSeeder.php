<?php

namespace Database\Seeders;

use App\Models\Subject;
use App\Models\School;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SubjectSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('subjects')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $schools = School::all();

        if ($schools->isEmpty()) {
            $this->command->info('No schools found. Please run SchoolSeeder first.');
            return;
        }

        $subjects = [
            ['name' => 'Mathematics', 'code' => 'MATH'],
            ['name' => 'English Language', 'code' => 'ENG'],
            ['name' => 'Amharic', 'code' => 'AMH'],
            ['name' => 'Science', 'code' => 'SCI'],
            ['name' => 'Social Studies', 'code' => 'SST'],
            ['name' => 'Geography', 'code' => 'GEO'],
            ['name' => 'History', 'code' => 'HIS'],
            ['name' => 'Civics', 'code' => 'CIV'],
            ['name' => 'Physics', 'code' => 'PHY'],
            ['name' => 'Chemistry', 'code' => 'CHEM'],
            ['name' => 'Biology', 'code' => 'BIO'],
            ['name' => 'Information Technology', 'code' => 'IT'],
            ['name' => 'Physical Education', 'code' => 'PE'],
            ['name' => 'Art', 'code' => 'ART'],
            ['name' => 'Music', 'code' => 'MUS'],
        ];

        $subjectCount = 0;

        foreach ($schools as $school) {
            $this->command->info("Creating subjects for school: {$school->name}");

            foreach ($subjects as $subject) {
                Subject::create([
                    'school_id' => $school->id,
                    'name' => $subject['name'],
                    'code' => $subject['code'],
                    'description' => $this->getSubjectDescription($subject['name']),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $subjectCount++;
            }

            $this->command->info("Created " . count($subjects) . " subjects for {$school->name}");
        }

        $this->command->info("Successfully created {$subjectCount} subjects across {$schools->count()} schools!");
    }

    private function getSubjectDescription($subjectName): string
    {
        $descriptions = [
            'Mathematics' => 'Study of numbers, quantities, shapes, and patterns',
            'English Language' => 'Study of English language and literature',
            'Amharic' => 'Study of Amharic language and literature',
            'Science' => 'Study of natural phenomena and scientific principles',
            'Social Studies' => 'Study of human society and social relationships',
            'Geography' => 'Study of Earth\'s landscapes, peoples, places, and environments',
            'History' => 'Study of past events and human affairs',
            'Civics' => 'Study of rights and duties of citizenship',
            'Physics' => 'Study of matter, energy, and the fundamental forces of nature',
            'Chemistry' => 'Study of substances and their interactions',
            'Biology' => 'Study of living organisms and their vital processes',
            'Information Technology' => 'Study of computers and digital systems',
            'Physical Education' => 'Development of physical fitness and sports skills',
            'Art' => 'Study and practice of visual arts and creativity',
            'Music' => 'Study and practice of musical theory and performance',
        ];

        return $descriptions[$subjectName] ?? "Study of {$subjectName}";
    }
}
