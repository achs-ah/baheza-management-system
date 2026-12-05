<?php

use App\Http\Controllers\Admin\InvitationController as AdminInvitationController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\OperationsController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Receiver\ReceiverDashboardController;
use App\Http\Controllers\Receiver\ReceiverModuleController;
use App\Http\Controllers\SearchController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// First page is Login (authenticated users go straight to dashboard)
Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }

    return Inertia::render('Auth/Login', [
        'status' => session('status'),
    ]);
})->name('home');

// Language switcher
Route::post('/locale', [LocaleController::class, 'switch'])->name('locale.switch');

// Employee invitation acceptance (public with secure token)
Route::get('/invitations/{token}', [InvitationController::class, 'showAccept'])->name('invitations.accept');
Route::post('/invitations/{token}', [InvitationController::class, 'storeAccept'])->name('invitations.store');

// Protected application routes (requires authentication, active account, and no-cache headers)
Route::middleware(['auth', 'active', 'no-cache'])->group(function () {
    Route::get('/dashboard', function () {
        return auth()->user()->hasRole('Receiver')
            ? app(ReceiverDashboardController::class)->index(request())
            : app(DashboardController::class)->index(request());
    })->name('dashboard');
    Route::get('/receiver/dashboard', [ReceiverDashboardController::class, 'index'])->name('receiver.dashboard');
    Route::post('/deposits/{deposit}/decision', [ReceiverModuleController::class, 'decideDeposit'])->name('deposits.decision');
    Route::get('/deposits/{deposit}/evidence', [ReceiverModuleController::class, 'depositEvidence'])->name('deposits.evidence');
    Route::prefix('receiver')->name('receiver.')->group(function () {
        Route::get('/{page}', [ReceiverModuleController::class, 'show'])->whereIn('page', ['villages','households','record-payment','payment-history','daily-collections','deposits','unpaid-customers','extra-charges','customer-reports','reports','notifications','profile'])->name('module');
        Route::post('/payments', [ReceiverModuleController::class, 'payment'])->name('payments.store');
        Route::post('/deposits', [ReceiverModuleController::class, 'deposit'])->name('deposits.store');
        Route::post('/customer-reports', [ReceiverModuleController::class, 'customerReport'])->name('customer-reports.store');
        Route::post('/extra-charges/{charge}/payments', [ReceiverModuleController::class, 'extraChargePayment'])->name('extra-charges.pay');
    });
    Route::get('/boss/dashboard/data', [DashboardController::class, 'bossData'])->name('boss.dashboard.data');

    // Boss notifications
    Route::patch('/boss/notifications/{notification}/read', [DashboardController::class, 'markNotificationAsRead'])
        ->name('boss.notifications.read');
    Route::patch('/boss/notifications/read-all', [DashboardController::class, 'markAllNotificationsAsRead'])
        ->name('boss.notifications.read-all');

    // Operational & Management Modules (Navbar sections)
    Route::get('/sectors', [OperationsController::class, 'sectors'])->name('sectors.index');
    Route::get('/collections', [OperationsController::class, 'collections'])->name('collections.index');
    Route::get('/payments', [OperationsController::class, 'payments'])->name('payments.index');
    Route::get('/reports', [OperationsController::class, 'reports'])->name('reports.index');
    Route::get('/settings', [OperationsController::class, 'settings'])->name('settings.index');
    Route::post('/settings', [OperationsController::class, 'updateSettings'])->name('settings.update');

    // Global real-time search
    Route::get('/search', [SearchController::class, 'search'])->name('search');
    Route::get('/search/query', [SearchController::class, 'search'])->name('search.query');

    // My Profile management
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile.show');
    Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');
    Route::post('/profile/photo', [ProfileController::class, 'updatePhoto'])->name('profile.photo');
    Route::delete('/profile/photo', [ProfileController::class, 'deletePhoto'])->name('profile.photo.destroy');

    // Administration: Employee, Invitation & Role Management
    Route::prefix('admin')->name('admin.')->group(function () {
        // Invitations
        Route::get('invitations', [AdminInvitationController::class, 'index'])->name('invitations.index');
        Route::post('invitations/{invitation}/resend', [AdminInvitationController::class, 'resend'])->name('invitations.resend');
        Route::post('invitations/{invitation}/cancel', [AdminInvitationController::class, 'cancel'])->name('invitations.cancel');

        // Employees
        Route::patch('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
        Route::resource('users', UserController::class);
    });
});
