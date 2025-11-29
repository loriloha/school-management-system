<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Drop existing tables if they exist (in correct order for dependencies)
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');
        Schema::dropIfExists('communication_logs');
        Schema::dropIfExists('academic_years');
        Schema::dropIfExists('timetables');
        Schema::dropIfExists('periods');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('exams');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('fee_structures');
        Schema::dropIfExists('fee_categories');
        Schema::dropIfExists('class_subject');
        Schema::dropIfExists('class_teacher');
        Schema::dropIfExists('teacher_subject');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('student_guardian');
        Schema::dropIfExists('students');
        Schema::dropIfExists('guardians');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('classes');
        Schema::dropIfExists('school_administrators');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
        Schema::dropIfExists('schools');

        // Create schools table
        Schema::create('schools', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->text('address');
            $table->string('phone');
            $table->string('email');
            $table->enum('type', ['public', 'private', 'international'])->default('private');
            $table->enum('level', ['primary', 'secondary', 'both'])->default('both');
            $table->integer('max_students')->default(1000);
            $table->string('logo_path')->nullable();
            $table->string('website')->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->date('establishment_date');
            $table->json('academic_settings')->nullable();
            $table->json('fee_settings')->nullable();
            $table->timestamps();
        });

        // Create users table
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->unique();
            $table->string('phone')->nullable();
            $table->string('gender')->nullable();
            $table->string('address')->nullable();
            $table->string('profile_img')->nullable();
            $table->enum('role', [
                'rammis_admin',
                'school_admin',
                'teacher',
                'finance_officer',
                'student',
                'parent_guardian',
                'librarian',
                'hr_officer'
            ])->default('student');
            $table->boolean('is_active')->default(true);
            $table->foreignId('school_id')
                ->nullable()
                ->constrained('schools')
                ->onDelete('cascade');
            $table->json('permissions')->nullable();
            $table->string('username')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        // Laravel authentication tables
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });

        // Teachers Table
        Schema::create('teachers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('school_id')->constrained('schools');
            $table->string('employee_id')->unique();
            $table->enum('qualification', [
                'diploma',
                'bachelors',
                'masters',
                'phd',
                'certificate'
            ])->default('bachelors');
            $table->string('specialization')->nullable();
            $table->integer('years_of_experience')->default(0);
            $table->date('joining_date');
            $table->enum('employment_type', [
                'full_time',
                'part_time',
                'contract',
                'substitute'
            ])->default('full_time');
            $table->decimal('salary', 10, 2)->nullable();
            $table->enum('status', [
                'active',
                'inactive',
                'on_leave',
                'terminated'
            ])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Create classes table
        Schema::create('classes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools');
            $table->string('name');
            $table->string('section')->nullable();
            $table->integer('capacity')->default(40);
            $table->string('academic_year')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools');
            $table->string('name');
            $table->string('code')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Teacher_subject table
        Schema::create('teacher_subject', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->foreignId('school_id')->constrained('schools')->onDelete('cascade');
            $table->enum('proficiency_level', ['beginner', 'intermediate', 'advanced', 'expert'])->default('intermediate');
            $table->integer('years_experience')->default(0);
            $table->timestamps();
            $table->unique(['teacher_id', 'subject_id', 'school_id']);
        });

        // Class_teacher table
        Schema::create('class_teacher', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->enum('role', ['homeroom', 'assistant', 'subject_teacher'])->default('subject_teacher');
            $table->timestamps();
            $table->unique(['class_id', 'teacher_id', 'role']);
        });

        Schema::create('class_subject', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->timestamps();
            $table->unique(['class_id', 'subject_id', 'teacher_id']);
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('school_id')->constrained('schools');
            $table->foreignId('class_id')->nullable()->constrained('classes');
            $table->string('admission_number')->unique();
            $table->date('birth_date');
            $table->integer('grade_level');
            $table->string('health_info')->nullable();
            $table->string('emergency_contact')->nullable();
            $table->string('blood_group')->nullable();
            $table->date('enrollment_date');
            $table->enum('status', ['active', 'inactive', 'graduated', 'transferred'])->default('active');
            $table->timestamps();
        });

        Schema::create('guardians', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->string('occupation')->nullable();
            $table->timestamps();
        });

        Schema::create('student_guardian', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students');
            $table->foreignId('guardian_id')->constrained('guardians');
            $table->string('relationship_to_student');
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        Schema::create('fee_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools');
            $table->string('name');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

         Schema::create('fee_structures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fee_category_id')->constrained('fee_categories');
            $table->foreignId('class_id')->constrained('classes');
            $table->decimal('amount', 10, 2);
            $table->decimal('late_fee_percentage', 5, 2)->default(0);
            $table->integer('grace_period_days')->default(0);
            $table->boolean('auto_generate_payments')->default(false);
            $table->enum('frequency', ['monthly', 'quarterly', 'yearly']);
            $table->date('due_date');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

         Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students');
            $table->foreignId('fee_id')->constrained('fee_structures');
            $table->string('invoice_number')->unique();
            $table->decimal('amount_paid', 10, 2);
            $table->decimal('late_fee_amount', 10, 2)->default(0);
            $table->decimal('original_amount', 10, 2)->nullable();
            $table->boolean('is_auto_generated')->default(false);
            $table->date('generated_date')->nullable();
            $table->date('payment_date');
            $table->enum('payment_method', ['bank_branch', 'mobile_banking', 'internet_banking', 'ussd', 'agent']);
            $table->string('transaction_id')->nullable();
            $table->date('due_date');
            $table->enum('status', ['pending', 'paid', 'overdue', 'cancelled'])->default('pending');
            $table->text('reconciliation_data')->nullable();
            $table->timestamps();
        });

        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students');
            $table->foreignId('class_id')->constrained('classes');
            $table->date('date');
            $table->enum('status', ['present', 'absent', 'late', 'excused', 'half_day']);
            $table->text('remarks')->nullable();
            $table->foreignId('recorded_by')->constrained('users');
            $table->timestamps();
        });

        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools');
            $table->string('name');
            $table->date('date');
            $table->foreignId('class_id')->constrained('classes');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students');
            $table->foreignId('subject_id')->constrained('subjects');
            $table->foreignId('exam_id')->constrained('exams');
            $table->decimal('mark', 5, 2);
            $table->string('grade_letter', 2);
            $table->text('comment')->nullable();
            $table->timestamps();
        });

        // Create periods table with STRONG unique constraint to prevent duplicates
        Schema::create('periods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->onDelete('cascade');
            $table->foreignId('class_id')
                  ->nullable()
                  ->constrained('classes')
                  ->onDelete('cascade');
            $table->integer('period_number');
            $table->time('start_time');
            $table->time('end_time');
            $table->string('name')->nullable();
            $table->enum('type', ['class', 'break', 'lunch', 'assembly'])->default('class');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            
            // STRONG unique constraint - prevents duplicate periods entirely
            $table->unique(['school_id', 'class_id', 'period_number'], 'unique_school_class_period');
        });

        // Updated timetables table - removed period_number since we use period_id
        Schema::create('timetables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->foreignId('period_id')
                  ->nullable()
                  ->constrained('periods')
                  ->onDelete('cascade');
            $table->enum('day', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']);
            $table->string('room')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            
            $table->unique(['class_id', 'day', 'period_id'], 'unique_class_slot');
            $table->unique(['teacher_id', 'day', 'period_id'], 'unique_teacher_slot');
        });

        Schema::create('academic_years', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools');
            $table->string('year_name');
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_current')->default(false);
            $table->timestamps();
        });

        Schema::create('communication_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_id')->constrained('users');
            $table->foreignId('receiver_id')->constrained('users');
            $table->enum('message_type', ['sms', 'email', 'app_notification']);
            $table->string('subject');
            $table->text('content');
            $table->timestamp('sent_date');
            $table->enum('status', ['sent', 'delivered', 'failed']);
            $table->timestamps();
        });

        // Assignments table
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('teachers')->onDelete('cascade');
            $table->foreignId('class_id')->constrained('classes')->onDelete('cascade');
            $table->foreignId('subject_id')->constrained('subjects')->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('instructions')->nullable();
            $table->decimal('total_marks', 5, 2)->nullable();
            $table->datetime('due_date');
            $table->enum('status', ['draft', 'published', 'closed'])->default('draft');
            $table->json('attachments')->nullable();
            $table->timestamps();
        });

        // Assignment submissions table
        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained('assignments')->onDelete('cascade');
            $table->foreignId('student_id')->constrained('students')->onDelete('cascade');
            $table->text('submission_text')->nullable();
            $table->json('attachments')->nullable();
            $table->datetime('submitted_at');
            $table->decimal('grade', 5, 2)->nullable();
            $table->text('feedback')->nullable();
            $table->datetime('graded_at')->nullable();
            $table->foreignId('graded_by')->nullable()->constrained('teachers')->onDelete('set null');
            $table->enum('status', ['submitted', 'graded', 'late'])->default('submitted');
            $table->timestamps();

            $table->unique(['assignment_id', 'student_id']);
        });


         //for the payment
        Schema::create('api_keys', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('key', 64)->unique();
            $table->string('secret', 64);
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        // Disable foreign key checks
        Schema::disableForeignKeyConstraints();

        // Drop in reverse order of creation
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');
        Schema::dropIfExists('communication_logs');
        Schema::dropIfExists('academic_years');
        Schema::dropIfExists('timetables');
        Schema::dropIfExists('periods');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('exams');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('fee_structures');
        Schema::dropIfExists('fee_categories');
        Schema::dropIfExists('class_subject');
        Schema::dropIfExists('class_teacher');
        Schema::dropIfExists('teacher_subject');
        Schema::dropIfExists('student_guardian');
        Schema::dropIfExists('students');
        Schema::dropIfExists('guardians');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('classes');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
        Schema::dropIfExists('schools');
        Schema::dropIfExists('api_keys');

        // Re-enable foreign key checks
        Schema::enableForeignKeyConstraints();
    }
};