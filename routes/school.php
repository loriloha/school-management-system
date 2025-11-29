<?php

use App\Http\Controllers\School\Guardian\GuardianAssignmentController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\School\Admin\ClassController;
use App\Http\Controllers\School\Admin\PeriodController;
use App\Http\Controllers\School\Admin\ProfileController;
use App\Http\Controllers\School\Admin\StudentController;
use App\Http\Controllers\School\Admin\SubjectController;
use App\Http\Controllers\School\Admin\TeacherController;
use App\Http\Controllers\School\Admin\AcademicController;
use App\Http\Controllers\School\Admin\AcademicYearController;
use App\Http\Controllers\School\Admin\DashboardController;
use App\Http\Controllers\School\Admin\TimetableController;
use App\Http\Controllers\School\Guardian\GuardianAttendanceController;
use App\Http\Controllers\School\Guardian\GuardianChildrenController;
use App\Http\Controllers\School\Guardian\GuardianCommunicationController;
use App\Http\Controllers\School\Guardian\GuardianDashboardController;
use App\Http\Controllers\School\Guardian\GuardianGradeController;
use App\Http\Controllers\School\Guardian\GuardianPaymentController;
use App\Http\Controllers\School\Guardian\GuardianProfileController;
use App\Http\Controllers\School\Guardian\GuardianTimetableController;
use App\Http\Controllers\School\Student\StudentAssignmentController;
use App\Http\Controllers\School\Student\StudentAttendanceController;
use App\Http\Controllers\School\Student\StudentClassController;
use App\Http\Controllers\School\Student\StudentDashboardController;
use App\Http\Controllers\School\Student\StudentGradeController;
use App\Http\Controllers\School\Student\StudentProfileController;
use App\Http\Controllers\School\Student\StudentTimetableController;
use App\Http\Controllers\School\Teacher\TeacherDashboardController;

use App\Http\Controllers\School\Teacher\ClassController as TeacherClassController;
use App\Http\Controllers\School\Teacher\ProfileController as TeacherProfileController;
use App\Http\Controllers\School\Teacher\StudentController as TeacherStudentController;
use App\Http\Controllers\School\Teacher\TimetableController as TeacherTimetableController;
use App\Http\Controllers\School\Teacher\AssignmentController as TeacherAssignmentController;
use App\Http\Controllers\School\Teacher\AttendanceController as TeacherAttendanceController;


use App\Http\Controllers\School\Admin\FeeCategoryController as FeeCategoryController;
use App\Http\Controllers\School\Admin\FeeStructureController as FeeStructureController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('school-admin')->name('school-admin.')->middleware(['role:school_admin'])->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        // Profile Management
        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');

        // Students Management
        Route::resource('students', StudentController::class)->except(['show']);
        Route::get('students/{student}/show', [StudentController::class, 'show'])->name('students.show');

        // Teachers Management
        Route::resource('teachers', TeacherController::class)->except(['show']);
        Route::get('teachers/{teacher}/show', [TeacherController::class, 'show'])->name('teachers.show');

        // Academics Management
        Route::get('/academics', [AcademicController::class, 'index'])->name('academics.index');

        // Classes Management
        Route::resource('classes', ClassController::class);
        Route::get('classes/{class}/show', [ClassController::class, 'show'])->name('classes.show');

        // Add routes for getting teachers by subject
        Route::get('/classes/get-subjects-by-teacher/{teacherId}', [ClassController::class, 'getSubjectsByTeacher'])
            ->name('classes.get-subjects-by-teacher');

        // Subjects Management
        Route::resource('subjects', SubjectController::class);
        Route::get('subjects/{subject}/show', [SubjectController::class, 'show'])->name('subjects.show');

        // Periods Management
        Route::get('/periods', [PeriodController::class, 'index'])->name('periods.index');
        Route::post('/periods', [PeriodController::class, 'store'])->name('periods.store');
        Route::post('/periods/destroy-all', [PeriodController::class, 'destroyAll'])->name('periods.destroy-all');
        Route::get('/periods/deletion-stats', [PeriodController::class, 'getDeletionStats'])->name('periods.deletion-stats');
        Route::get('/periods/by-class/{classId}', [PeriodController::class, 'getClassPeriods'])
            ->name('periods.by-class');
        Route::post('/periods/copy', [PeriodController::class, 'copyToClass'])
            ->name('periods.copy');

        // Timetable Management
        Route::prefix('timetable')->name('timetable.')->group(function () {
            Route::get('/', [TimetableController::class, 'index'])->name('index');
            Route::get('/{timetable}/edit', [TimetableController::class, 'edit'])->name('edit');
            Route::put('/{timetable}', [TimetableController::class, 'update'])->name('update');
            Route::delete('/{timetable}', [TimetableController::class, 'destroy'])->name('destroy');
            
            // API routes for timetable operations
            Route::post('/check-availability', [TimetableController::class, 'checkAvailability'])->name('check-availability');
            Route::post('/bulk-update', [TimetableController::class, 'bulkUpdate'])->name('bulk-update');
            Route::get('/subjects/by-class/{classId}', [TimetableController::class, 'getSubjectsByClass'])
                ->name('subjects.by-class');
            Route::get('/periods/by-class/{classId}', [TimetableController::class, 'getClassPeriods'])
                ->name('periods.by-class');
            Route::get('/data', [TimetableController::class, 'getTimetableData'])->name('data');
            Route::get('/available-periods', [TimetableController::class, 'getAvailablePeriods'])->name('available-periods');
        });

        Route::resource('academic-years', AcademicYearController::class)->except(['show']);
        Route::post('academic-years/{academicYear}/set-current', [AcademicYearController::class, 'setCurrent'])
            ->name('academic-years.set-current');



        // Fee Category Management
        Route::resource('fee-categories', FeeCategoryController::class)->except(['show']);
        Route::get('fee-categories/{feeCategory}/show', [FeeCategoryController::class, 'show'])->name('fee-categories.show');
        Route::post('fee-categories/bulk-activate', [FeeCategoryController::class, 'bulkActivate'])->name('fee-categories.bulk-activate');
        Route::post('fee-categories/bulk-deactivate', [FeeCategoryController::class, 'bulkDeactivate'])->name('fee-categories.bulk-deactivate');

    // Fee Structures Management
        Route::resource('fee-structures', FeeStructureController::class)->except(['show']);
        Route::get('fee-structures/{feeStructure}/show', [FeeStructureController::class, 'show'])->name('fee-structures.show');
        Route::post('fee-structures/bulk-activate', [FeeStructureController::class, 'bulkActivate'])->name('fee-structures.bulk-activate');
        Route::post('fee-structures/bulk-deactivate', [FeeStructureController::class, 'bulkDeactivate'])->name('fee-structures.bulk-deactivate');
    
    // Fee Structure API routes
        Route::get('/fee-structures/get-by-class/{classId}', [FeeStructureController::class, 'getByClass'])
        ->name('fee-structures.get-by-class');
        Route::get('/fee-structures/get-categories', [FeeStructureController::class, 'getCategories'])
        ->name('fee-structures.get-categories');








        // Settings
        Route::get('/settings', function () {
            return inertia('School/Admin/Settings');
        })->name('settings');
    });


    // Teacher Routes
    Route::prefix('teacher')->name('teacher.')->middleware(['role:teacher'])->group(function () {
        // Dashboard
        Route::get('/dashboard', [TeacherDashboardController::class, 'index'])->name('dashboard');

        // Profile Management
        Route::get('/profile', [TeacherProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [TeacherProfileController::class, 'update'])->name('profile.update');

        // Classes Management
        Route::get('/classes', [TeacherClassController::class, 'index'])->name('classes.index');
        Route::get('/classes/{class}', [TeacherClassController::class, 'show'])->name('classes.show');
        Route::get('/classes/{class}/students', [TeacherClassController::class, 'students'])->name('classes.students');
        Route::get('/classes/{class}/attendance', [TeacherClassController::class, 'attendance'])->name('classes.attendance');

        // Students Management
        Route::get('/students', [TeacherStudentController::class, 'index'])->name('students.index');
        Route::get('/students/{student}', [TeacherStudentController::class, 'show'])->name('students.show');
        Route::get('/students/{student}/performance', [TeacherStudentController::class, 'performance'])->name('students.performance');

        // Attendance Management
        Route::get('/attendance', [TeacherAttendanceController::class, 'index'])->name('attendance.index');
        Route::get('/attendance/{class}/today', [TeacherAttendanceController::class, 'today'])->name('attendance.today');
        Route::post('/attendance/{class}/mark', [TeacherAttendanceController::class, 'mark'])->name('attendance.mark');
        Route::get('/attendance/{class}/history', [TeacherAttendanceController::class, 'history'])->name('attendance.history');
        Route::get('/attendance/reports', [TeacherAttendanceController::class, 'reports'])->name('attendance.reports');
        Route::get('/attendance/history', [TeacherAttendanceController::class, 'allHistory'])->name('attendance.all-history');
        Route::get('/attendance/{class}/date/{date}', [TeacherAttendanceController::class, 'dailyAttendance'])
            ->name('attendance.daily');

        // Assignments Management

        Route::resource('assignments', TeacherAssignmentController::class);
        Route::get('/assignments/{assignment}/submissions', [TeacherAssignmentController::class, 'submissions'])->name('assignments.submissions');
        Route::get('/assignments/{assignment}/submissions/{submission}', [TeacherAssignmentController::class, 'submissionDetail'])->name('assignments.submission.detail');
        Route::patch('/assignments/{assignment}/submissions/{submission}/grade', [TeacherAssignmentController::class, 'gradeSubmission'])->name('assignments.submissions.grade');
        Route::get('/assignments/get-subjects/{classId}', [TeacherAssignmentController::class, 'getSubjectsByClass'])->name('assignments.get-subjects');
        Route::get('/assignments/{assignment}/submissions/{submission}/download/{attachmentIndex}', [TeacherAssignmentController::class, 'downloadAttachment'])
            ->name('assignments.submissions.download');

        // Timetable Management
        Route::get('/timetable', [TeacherTimetableController::class, 'index'])->name('timetable.index');
        Route::get('/timetable/weekly', [TeacherTimetableController::class, 'weekly'])->name('timetable.weekly');
        Route::get('/timetable/daily', [TeacherTimetableController::class, 'daily'])->name('timetable.daily');

        // Settings
        Route::get('/settings', function () {
            return inertia('School/Teacher/Settings');
        })->name('settings');
    });

    // Student Routes
    Route::prefix('student')->name('student.')->middleware(['role:student'])->group(function () {
        // Dashboard
        Route::get('/dashboard', [StudentDashboardController::class, 'index'])->name('dashboard');

        // Profile Management
        Route::get('/profile', [StudentProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [StudentProfileController::class, 'update'])->name('profile.update');

        // Classes Management
        Route::get('/classes', [StudentClassController::class, 'index'])->name('classes.index');
        Route::get('/classes/{class}', [StudentClassController::class, 'show'])->name('classes.show');

        // Timetable Management
        Route::get('/timetable', [StudentTimetableController::class, 'index'])->name('timetable.index');
        Route::get('/timetable/weekly', [StudentTimetableController::class, 'weekly'])->name('timetable.weekly');
        Route::get('/timetable/daily', [StudentTimetableController::class, 'daily'])->name('timetable.daily');

        // Assignments Management
        Route::get('/assignments', [StudentAssignmentController::class, 'index'])->name('assignments.index');
        Route::get('/assignments/{assignment}', [StudentAssignmentController::class, 'show'])->name('assignments.show');
        Route::get('/assignments/{assignment}/submit', [StudentAssignmentController::class, 'create'])->name('assignments.submit');
        Route::post('/assignments/{assignment}/submit', [StudentAssignmentController::class, 'store'])->name('assignments.submit.store');
        Route::get('/assignments/{assignment}/submission', [StudentAssignmentController::class, 'submission'])->name('assignments.submission');
        Route::get(
            '/assignments/submission/{submission}/download/{attachmentIndex}',
            [StudentAssignmentController::class, 'downloadAttachment']
        )
            ->name('assignments.submission.download');


        // Attendance Management
        Route::get('/attendance', [StudentAttendanceController::class, 'index'])->name('attendance.index');
        Route::get('/attendance/history', [StudentAttendanceController::class, 'history'])->name('attendance.history');
        Route::get('/attendance/reports', [StudentAttendanceController::class, 'reports'])->name('attendance.reports');

        // Grades Management
        Route::get('/grades', [StudentGradeController::class, 'index'])->name('grades.index');
        Route::get('/grades/subject/{subject}', [StudentGradeController::class, 'bySubject'])->name('grades.by-subject');

        // Settings
        Route::get('/settings', function () {
            return inertia('School/Student/Settings');
        })->name('settings');
    });


    // Guardian Routes
    Route::prefix('guardian')->name('guardian.')->middleware(['role:parent_guardian'])->group(function () {
        // Dashboard
        Route::get('/dashboard', [GuardianDashboardController::class, 'index'])->name('dashboard');

        // Profile Management
        Route::get('/profile', [GuardianProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [GuardianProfileController::class, 'update'])->name('profile.update');

        // Children Management
        Route::get('/children', [GuardianChildrenController::class, 'index'])->name('children.index');
        Route::get('/children/{student}', [GuardianChildrenController::class, 'show'])->name('children.show');

        // Attendance Management
        Route::get('/attendance', [GuardianAttendanceController::class, 'index'])->name('attendance.index');
        Route::get('/attendance/{student}', [GuardianAttendanceController::class, 'studentAttendance'])->name('attendance.student');
        Route::get('/attendance/{student}/history', [GuardianAttendanceController::class, 'attendanceHistory'])->name('attendance.history');

        // Grades Management
        Route::get('/grades', [GuardianGradeController::class, 'index'])->name('grades.index');
        Route::get('/grades/{student}', [GuardianGradeController::class, 'studentGrades'])->name('grades.student');

        // Timetable Management
        Route::get('/timetable', [GuardianTimetableController::class, 'index'])->name('timetable.index');
        Route::get('/timetable/{student}', [GuardianTimetableController::class, 'studentTimetable'])->name('timetable.student');

        // Assignments Management
        Route::get('/assignments', [GuardianAssignmentController::class, 'index'])->name('assignments.index');
        Route::get('/assignments/{student}', [GuardianAssignmentController::class, 'studentAssignments'])->name('assignments.student');

        // Fee Payments Management
        Route::get('/payments', [GuardianPaymentController::class, 'index'])->name('payments.index');
        Route::get('/payments/{student}', [GuardianPaymentController::class, 'studentPayments'])->name('payments.student');
        Route::post('/payments/{fee}/pay', [GuardianPaymentController::class, 'payFee'])->name('payments.pay');

        // Messages Management
        Route::get('/messages', [GuardianCommunicationController::class, 'index'])->name('messages.index');
        Route::post('/messages', [GuardianCommunicationController::class, 'store'])->name('messages.store');
        Route::get('/messages/{message}', [GuardianCommunicationController::class, 'show'])->name('messages.show');

        // Settings
        Route::get('/settings', function () {
            return inertia('School/Guardian/Settings');
        })->name('settings');
    });
});
