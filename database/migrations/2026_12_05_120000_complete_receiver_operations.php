<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('deposits', function (Blueprint $table) {
            $table->foreignId('village_id')->nullable()->after('receiver_id')->constrained()->nullOnDelete();
            $table->foreignId('collection_id')->nullable()->after('village_id')->constrained('collections')->nullOnDelete();
            $table->string('evidence_path')->nullable()->after('reference_number');
            $table->date('deposit_date')->nullable()->after('amount');
        });
        Schema::table('payments', function (Blueprint $table) {
            $table->string('payment_method')->default('cash')->change();
            $table->foreignId('collection_id')->nullable()->after('receiver_id')->constrained('collections')->nullOnDelete();
            $table->string('momo_transaction_id')->nullable()->change();
        });
        Schema::table('extra_charges', function (Blueprint $table) {
            $table->unsignedInteger('extra_bags')->default(1)->after('amount');
            $table->foreignId('payment_id')->nullable()->after('approved_at')->constrained('payments')->nullOnDelete();
        });
        Schema::create('customer_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('household_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reported_by')->constrained('users')->cascadeOnDelete();
            $table->enum('type', ['move_out', 'vacant', 'complaint', 'correction']);
            $table->text('description');
            $table->json('details')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customer_reports');
        Schema::table('extra_charges', function (Blueprint $table) { $table->dropConstrainedForeignId('payment_id'); $table->dropColumn('extra_bags'); });
        Schema::table('payments', function (Blueprint $table) { $table->dropConstrainedForeignId('collection_id'); });
        Schema::table('deposits', function (Blueprint $table) { $table->dropConstrainedForeignId('collection_id'); $table->dropConstrainedForeignId('village_id'); $table->dropColumn(['evidence_path', 'deposit_date']); });
    }
};
