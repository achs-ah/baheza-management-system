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
        Schema::create('deposits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('receiver_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->enum('deposit_method', ['cash', 'momo', 'bank'])->default('bank');
            $table->string('reference_number')->nullable(); // bank slip or mobile money ref
            $table->enum('status', ['pending', 'verified', 'rejected'])->default('pending');
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('reconciliations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('accountant_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('receiver_id')->constrained('users')->cascadeOnDelete();
            $table->date('reconciliation_date');
            $table->decimal('collected_cash', 10, 2)->default(0);
            $table->decimal('collected_momo', 10, 2)->default(0);
            $table->decimal('deposited_amount', 10, 2)->default(0);
            $table->decimal('discrepancy_amount', 10, 2)->default(0);
            $table->enum('status', ['balanced', 'discrepancy'])->default('balanced');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('receiver_debts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('receiver_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->string('reason');
            $table->enum('status', ['pending', 'cleared'])->default('pending');
            $table->timestamp('cleared_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('receiver_debts');
        Schema::dropIfExists('reconciliations');
        Schema::dropIfExists('deposits');
    }
};
