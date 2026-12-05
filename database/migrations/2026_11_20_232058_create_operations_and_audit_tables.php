<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('payrolls', function (Blueprint $table) {
            $table->id();
            $table->string('month_year'); // e.g. 2026-11
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->integer('employee_count')->default(0);
            $table->foreignId('prepared_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('signed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('signed_at')->nullable();
            $table->enum('status', ['draft', 'prepared', 'signed', 'paid'])->default('draft');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('plate_number')->unique();
            $table->string('vehicle_type')->default('Compactor Truck');
            $table->string('model')->nullable();
            $table->string('driver_name')->nullable();
            $table->enum('status', ['operational', 'maintenance', 'accident'])->default('operational');
            $table->text('issue_description')->nullable();
            $table->decimal('maintenance_cost', 10, 2)->nullable();
            $table->timestamps();
        });

        Schema::create('recruitment_applications', function (Blueprint $table) {
            $table->id();
            $table->string('applicant_name');
            $table->string('email');
            $table->string('phone');
            $table->string('role_applied'); // Receiver, Driver, Cleaner, Intern
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action'); // e.g. deposit.verified, employee.transferred, payroll.signed
            $table->string('entity_type')->nullable();
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->text('description');
            $table->string('ip_address')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('recruitment_applications');
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('payrolls');
    }
};
