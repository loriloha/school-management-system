<?php

namespace Tests\Feature;

use App\Models\Period;
use App\Models\Timetable;
use App\Models\Classes;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\User;
use App\Models\School;
use App\Services\PeriodManagementService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PeriodTimetableTest extends TestCase
{
    use RefreshDatabase;

    protected $school;
    protected $user;
    protected $class;
    protected $subject;
    protected $teacher;

    protected function setUp(): void
    {
        parent::setUp();

        // Create test data manually
        $this->school = School::create([
            'code' => 'TEST001',
            'name' => 'Test School',
            'address' => 'Test Address',
            'phone' => '1234567890',
            'email' => 'test@school.com',
            'type' => 'private',
            'level' => 'both',
            'max_students' => 1000,
            'is_active' => true,
            'establishment_date' => now()->subYears(5)
        ]);

        $this->user = User::create([
            'first_name' => 'Test',
            'last_name' => 'Admin',
            'email' => 'admin@test.com',
            'username' => 'testadmin',
            'password' => bcrypt('password'),
            'role' => 'school_admin',
            'school_id' => $this->school->id,
            'is_active' => true
        ]);

        $this->class = Classes::create([
            'name' => 'Test Class',
            'school_id' => $this->school->id,
            'is_active' => true
        ]);

        $this->subject = Subject::create([
            'name' => 'Test Subject',
            'code' => 'TS001',
            'school_id' => $this->school->id,
            'is_active' => true
        ]);

        $this->teacher = Teacher::create([
            'user_id' => $this->user->id,
            'school_id' => $this->school->id,
            'is_active' => true
        ]);
    }

    public function test_can_create_periods_without_duplicates()
    {
        $periodService = new PeriodManagementService();

        $periodsData = [
            [
                'period_number' => 1,
                'start_time' => '08:00',
                'end_time' => '08:45',
                'name' => 'Period 1',
                'type' => 'class'
            ],
            [
                'period_number' => 2,
                'start_time' => '08:45',
                'end_time' => '09:30',
                'name' => 'Period 2',
                'type' => 'class'
            ]
        ];

        $result = $periodService->createOrUpdatePeriods($periodsData, $this->school->id);

        $this->assertTrue($result['success']);
        $this->assertEquals(2, Period::where('school_id', $this->school->id)->count());
    }

    public function test_can_copy_periods_between_classes()
    {
        // Create periods for source class
        $sourcePeriods = [
            [
                'period_number' => 1,
                'start_time' => '08:00',
                'end_time' => '08:45',
                'name' => 'Period 1',
                'type' => 'class'
            ]
        ];

        $periodService = new PeriodManagementService();
        $periodService->createOrUpdatePeriods($sourcePeriods, $this->school->id, $this->class->id);

        // Create target class
        $targetClass = Classes::factory()->create(['school_id' => $this->school->id]);

        // Copy periods
        $result = $periodService->copyPeriodsToClass($this->school->id, $this->class->id, $targetClass->id);

        $this->assertTrue($result['success']);
        $this->assertEquals(2, Period::where('school_id', $this->school->id)->count());
    }

    public function test_can_create_timetable_with_period_relationship()
    {
        // Create a period
        $period = Period::create([
            'school_id' => $this->school->id,
            'class_id' => $this->class->id,
            'period_number' => 1,
            'start_time' => '08:00',
            'end_time' => '08:45',
            'name' => 'Period 1',
            'type' => 'class',
            'is_active' => true
        ]);

        // Create timetable entry
        $timetable = Timetable::create([
            'class_id' => $this->class->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'period_id' => $period->id,
            'day' => 'monday',
            'room' => 'Room 101',
            'is_active' => true
        ]);

        $this->assertDatabaseHas('timetables', [
            'id' => $timetable->id,
            'period_id' => $period->id
        ]);

        // Test relationship
        $this->assertEquals($period->id, $timetable->period->id);
        $this->assertEquals($period->start_time->format('H:i'), '08:00');
    }

    public function test_period_validation_prevents_duplicates()
    {
        $periodService = new PeriodManagementService();

        $invalidPeriodsData = [
            [
                'period_number' => 1,
                'start_time' => '08:00',
                'end_time' => '08:45',
                'name' => 'Period 1',
                'type' => 'class'
            ],
            [
                'period_number' => 1, // Duplicate period number
                'start_time' => '08:45',
                'end_time' => '09:30',
                'name' => 'Period 2',
                'type' => 'class'
            ]
        ];

        $result = $periodService->createOrUpdatePeriods($invalidPeriodsData, $this->school->id);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('Duplicate period number', $result['message']);
    }

    public function test_period_validation_prevents_time_conflicts()
    {
        $periodService = new PeriodManagementService();

        $invalidPeriodsData = [
            [
                'period_number' => 1,
                'start_time' => '08:00',
                'end_time' => '08:45',
                'name' => 'Period 1',
                'type' => 'class'
            ],
            [
                'period_number' => 2,
                'start_time' => '08:30', // Overlaps with previous period
                'end_time' => '09:15',
                'name' => 'Period 2',
                'type' => 'class'
            ]
        ];

        $result = $periodService->createOrUpdatePeriods($invalidPeriodsData, $this->school->id);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('Gap/Overlap', $result['message']);
    }

    public function test_can_safely_update_period_with_timetable_dependencies()
    {
        // Create period
        $period = Period::create([
            'school_id' => $this->school->id,
            'class_id' => $this->class->id,
            'period_number' => 1,
            'start_time' => '08:00',
            'end_time' => '08:45',
            'name' => 'Period 1',
            'type' => 'class',
            'is_active' => true
        ]);

        // Create timetable entry
        $timetable = Timetable::create([
            'class_id' => $this->class->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'period_id' => $period->id,
            'day' => 'monday',
            'room' => 'Room 101',
            'is_active' => true
        ]);

        // Update period with time change
        $newPeriod = $period->safeUpdate([
            'period_number' => 1,
            'start_time' => '08:15', // Changed time
            'end_time' => '09:00',
            'name' => 'Updated Period 1',
            'type' => 'class'
        ]);

        // Should create new period and migrate timetable
        $this->assertInstanceOf(Period::class, $newPeriod);
        $this->assertEquals('08:15', $newPeriod->start_time->format('H:i'));
        
        // Original period should be deactivated
        $period->refresh();
        $this->assertFalse($period->is_active);
        
        // Timetable should point to new period
        $timetable->refresh();
        $this->assertEquals($newPeriod->id, $timetable->period_id);
    }

    public function test_can_detect_timetable_conflicts()
    {
        // Create period
        $period = Period::create([
            'school_id' => $this->school->id,
            'class_id' => $this->class->id,
            'period_number' => 1,
            'start_time' => '08:00',
            'end_time' => '08:45',
            'name' => 'Period 1',
            'type' => 'class',
            'is_active' => true
        ]);

        // Create first timetable entry
        Timetable::create([
            'class_id' => $this->class->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'period_id' => $period->id,
            'day' => 'monday',
            'room' => 'Room 101',
            'is_active' => true
        ]);

        // Try to create conflicting timetable entry
        $this->assertFalse(Timetable::isClassAvailable($this->class->id, 'monday', $period->id));
        $this->assertFalse(Timetable::isTeacherAvailable($this->teacher->id, 'monday', $period->id));
    }
}
