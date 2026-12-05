<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\UserController;
use App\Models\AuditLog;
use App\Models\Cell;
use App\Models\Collection;
use App\Models\Deposit;
use App\Models\EmployeeInvitation;
use App\Models\ExtraCharge;
use App\Models\Household;
use App\Models\Payment;
use App\Models\ReceiverDebt;
use App\Models\RecruitmentApplication;
use App\Models\Sector;
use App\Models\User;
use App\Models\Village;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the comprehensive operations dashboard.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        // 1. Employee Statistics
        $totalEmployees = User::count();
        $activeEmployees = User::where('is_active', true)->count();
        $inactiveEmployees = User::where('is_active', false)->count();

        $roleCounts = [];
        foreach (UserController::OFFICIAL_ROLES as $roleName) {
            $roleCounts[$roleName] = User::role($roleName)->count();
        }

        // 2. Invitation Statistics
        $pendingInvitations = EmployeeInvitation::where('status', 'pending')
            ->where('expires_at', '>', now())
            ->count();

        $expiredInvitations = EmployeeInvitation::where('status', 'expired')
            ->orWhere(fn ($q) => $q->where('status', 'pending')->where('expires_at', '<=', now()))
            ->count();

        $acceptedInvitations = EmployeeInvitation::where('status', 'accepted')->count();

        // 3. Household Statistics
        $totalHouseholds = Household::count();
        $activeHouseholds = Household::where('status', 'active')->count();
        $vacantHouseholds = Household::where('status', 'vacant')->count();
        $movedOutHouseholds = Household::where('status', 'moved_out')->count();

        // 4. Collection Overview
        $collectionRuns = Collection::count();
        $scheduledCollections = Collection::where('status', 'scheduled')->count();
        $inProgressCollections = Collection::where('status', 'in_progress')->count();
        $completedCollections = Collection::where('status', 'completed')->count();
        $totalCollectedHouseholds = (int) Collection::sum('collected_households');

        // 5. Financial Overview
        $totalPayments = (float) Payment::sum('amount');
        $verifiedPayments = (float) Payment::where('is_verified', true)->sum('amount');
        $verifiedDeposits = (float) Deposit::where('status', 'verified')->sum('amount');
        $pendingDeposits = (float) Deposit::where('status', 'pending')->sum('amount');
        $pendingDebt = (float) ReceiverDebt::where('status', 'pending')->sum('amount');

        // 6. Pending Approvals
        $pendingApprovals = [
            'deposits' => Deposit::where('status', 'pending')->count(),
            'extra_charges' => ExtraCharge::where('status', 'pending')->count(),
            'recruitment' => RecruitmentApplication::where('status', 'pending')->count(),
        ];
        $totalPendingApprovals = array_sum($pendingApprovals);

        // 7. Recent Company Activity (Audit Trail)
        $recentActivity = AuditLog::with('user')
            ->latest('id')
            ->take(8)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'user_name' => $log->user?->name ?? 'System',
                'created_at' => $log->created_at?->diffForHumans() ?? 'recently',
            ]);

        // 8. Geographical Infrastructure
        $sectorsCount = Sector::count();

        $isBoss = $user->hasRole('Boss');
        $isGM = $user->hasRole('General Manager');

        $viewData = [
            'metrics' => [
                'employees' => [
                    'total' => $totalEmployees,
                    'active' => $activeEmployees,
                    'inactive' => $inactiveEmployees,
                    'by_role' => $roleCounts,
                ],
                'invitations' => [
                    'pending' => $pendingInvitations,
                    'expired' => $expiredInvitations,
                    'accepted' => $acceptedInvitations,
                ],
                'households' => [
                    'total' => $totalHouseholds,
                    'active' => $activeHouseholds,
                    'vacant' => $vacantHouseholds,
                    'moved_out' => $movedOutHouseholds,
                ],
                'collections' => [
                    'total_runs' => $collectionRuns,
                    'scheduled' => $scheduledCollections,
                    'in_progress' => $inProgressCollections,
                    'completed' => $completedCollections,
                    'collected_households' => $totalCollectedHouseholds,
                ],
                'financials' => [
                    'total_payments' => $totalPayments,
                    'verified_payments' => $verifiedPayments,
                    'verified_deposits' => $verifiedDeposits,
                    'pending_deposits' => $pendingDeposits,
                    'pending_debt' => $pendingDebt,
                ],
                'pending_approvals' => [
                    'total' => $totalPendingApprovals,
                    'items' => $pendingApprovals,
                ],
                'sectors_count' => $sectorsCount,
            ],
            'recentActivity' => $recentActivity,
            'isBoss' => $isBoss,
            'isGM' => $isGM,
        ];

        if ($isBoss) {
            $viewData['boss_dashboard'] = $this->buildBossDashboardData($request);
        }

        return Inertia::render('Dashboard', $viewData);
    }

    /**
     * AJAX endpoint: returns boss dashboard data as JSON for period filter calls.
     */
    public function bossData(Request $request): JsonResponse
    {
        abort_unless($request->user()->hasRole('Boss'), 403);

        return response()->json([
            'boss_dashboard' => $this->buildBossDashboardData($request),
        ]);
    }

    /**
     * Mark one Boss notification as read.
     */
    public function markNotificationAsRead(Request $request, string $notification): JsonResponse
    {
        abort_unless($request->user()->hasRole('Boss'), 403);

        $item = $request->user()
            ->notifications()
            ->where('id', $notification)
            ->firstOrFail();

        $item->markAsRead();

        return response()->json([
            'message' => 'Notification marked as read.',
        ]);
    }

    /**
     * Mark all unread Boss notifications as read.
     */
    public function markAllNotificationsAsRead(Request $request): JsonResponse
    {
        abort_unless($request->user()->hasRole('Boss'), 403);

        $request->user()->unreadNotifications->markAsRead();

        return response()->json([
            'message' => 'All notifications marked as read.',
        ]);
    }

    /**
     * Build the full boss dashboard data array.
     * Shared between index() and bossData().
     */
    private function buildBossDashboardData(Request $request): array
    {
        $period = $request->query('period', 'month');
        $trendMonths = (int) $request->query('trend_months', 12);
        if (! in_array($trendMonths, [6, 12], true)) {
            $trendMonths = 12;
        }

        // ── 1. Top 4 KPI stats ──────────────────────────────────────────────
        $activeSectors = Sector::where('is_active', true)->count();
        $totalSectors = Sector::count();
        $totalCells = Cell::count();
        $totalVillages = Village::count();

        $totalEmployees = User::count();
        $activeEmployees = User::where('is_active', true)->count();
        $inactiveEmployees = User::where('is_active', false)->count();

        $totalHouseholds = Household::count();
        $activeHouseholds = Household::where('status', 'active')->count();
        $vacantHouseholds = Household::where('status', 'vacant')->count();
        $movedOutHouseholds = Household::where('status', 'moved_out')->count();

        $paymentsAllTime = (float) Payment::sum('amount');

        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $monthEnd = Carbon::now()->endOfMonth()->toDateString();
        $paymentsThisMonth = (float) Payment::whereBetween('payment_date', [$monthStart, $monthEnd])->sum('amount');

        $stats = [
            'active_sectors' => $activeSectors,
            'total_sectors' => $totalSectors,
            'total_cells' => $totalCells,
            'total_villages' => $totalVillages,
            'total_employees' => $totalEmployees,
            'active_employees' => $activeEmployees,
            'inactive_employees' => $inactiveEmployees,
            'total_households' => $totalHouseholds,
            'active_households' => $activeHouseholds,
            'vacant_households' => $vacantHouseholds,
            'moved_out_households' => $movedOutHouseholds,
            'payments_all_time' => $paymentsAllTime,
            'payments_this_month' => $paymentsThisMonth,
        ];

        // ── 2. Collection Trend (monthly money collected) ───────────────────
        $collectionTrend = $this->buildCollectionTrend($trendMonths);

        // ── 3. Payment Methods Pie (with total amount in middle) ────────────
        $paymentMethods = $this->buildPaymentMethods($paymentsAllTime);

        // ── 4. Sectors Performance (sector, collected, target, %, status) ───
        $sectorPerformance = $this->buildSectorPerformance($period);

        // ── 5. Outstanding Payments (money & customers left) ────────────────
        $outstandingPayments = $this->buildOutstandingPayments($monthStart, $monthEnd);

        // ── 6. Bottom Card 1: Collection Status ─────────────────────────────
        $totalRuns = Collection::count();
        $completedRuns = Collection::where('status', 'completed')->count();
        $inProgressRuns = Collection::where('status', 'in_progress')->count();
        $scheduledRuns = Collection::where('status', 'scheduled')->count();
        $totalRunHouseholds = (int) Collection::sum('total_households');
        $collectedRunHouseholds = (int) Collection::sum('collected_households');

        $collectionStatus = [
            'total_runs' => $totalRuns,
            'completed' => $completedRuns,
            'in_progress' => $inProgressRuns,
            'scheduled' => $scheduledRuns,
            'total_households' => $totalRunHouseholds,
            'collected_households' => $collectedRunHouseholds,
            'completion_rate' => $totalRuns > 0 ? round(($completedRuns / $totalRuns) * 100, 1) : 0.0,
            'coverage_rate' => $totalRunHouseholds > 0 ? round(($collectedRunHouseholds / $totalRunHouseholds) * 100, 1) : 0.0,
        ];

        // ── 7. Bottom Card 2: Top Performance Receivers ─────────────────────
        $topReceivers = $this->buildTopReceivers();

        // ── 8. Bottom Card 3: Recent Activities ─────────────────────────────
        $recentActivities = AuditLog::with('user')
            ->latest('id')
            ->take(8)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'entity_type' => $log->entity_type,
                'entity_id' => $log->entity_id,
                'description' => $log->description,
                'user_name' => $log->user?->name ?? 'System',
                'created_at' => $log->created_at?->toIso8601String(),
                'time_ago' => $log->created_at?->diffForHumans() ?? 'recently',
            ])
            ->values()
            ->all();

        // ── 9. Notifications ────────────────────────────────────────────────
        [$notifications, $unreadCount] = $this->buildNotifications($request->user());

        return [
            'stats' => $stats,
            'collection_trend' => $collectionTrend,
            'payment_methods' => $paymentMethods,
            'sector_performance' => $sectorPerformance,
            'outstanding_payments' => $outstandingPayments,
            'collection_status' => $collectionStatus,
            'top_receivers' => $topReceivers,
            'recent_activities' => $recentActivities,
            'notifications' => $notifications,
            'unread_notifications' => $unreadCount,
            'period' => $period,
            'trend_months' => $trendMonths,
        ];
    }

    /**
     * Build monthly collection money trend for the last N months.
     */
    private function buildCollectionTrend(int $months = 12): array
    {
        $start = Carbon::now()->subMonths($months - 1)->startOfMonth();
        $end = Carbon::now()->endOfMonth();

        $payments = Payment::query()
            ->whereBetween('payment_date', [$start->toDateString(), $end->toDateString()])
            ->get(['amount', 'payment_date']);

        $byMonth = [];
        foreach ($payments as $payment) {
            $key = Carbon::parse($payment->payment_date)->format('Y-m');
            if (! isset($byMonth[$key])) {
                $byMonth[$key] = ['amount' => 0.0, 'count' => 0];
            }
            $byMonth[$key]['amount'] += (float) $payment->amount;
            $byMonth[$key]['count'] += 1;
        }

        $trend = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $dt = Carbon::now()->subMonths($i)->startOfMonth();
            $key = $dt->format('Y-m');
            $entry = $byMonth[$key] ?? ['amount' => 0.0, 'count' => 0];

            $trend[] = [
                'month_key' => $key,
                'month_num' => (int) $dt->format('n'),
                'year' => (int) $dt->format('Y'),
                'amount' => round($entry['amount'], 2),
                'count' => $entry['count'],
            ];
        }

        return $trend;
    }

    /**
     * Build payment methods distribution for the donut/pie chart.
     */
    private function buildPaymentMethods(float $totalAmount): array
    {
        $grouped = Payment::query()
            ->select('payment_method', DB::raw('SUM(amount) as total'), DB::raw('COUNT(*) as tx_count'))
            ->groupBy('payment_method')
            ->get()
            ->keyBy('payment_method');

        $methods = ['momo', 'cash'];
        $items = [];

        foreach ($methods as $method) {
            $row = $grouped->get($method);
            $amount = $row ? (float) $row->total : 0.0;
            $count = $row ? (int) $row->tx_count : 0;

            $items[] = [
                'method' => $method,
                'amount' => $amount,
                'count' => $count,
                'percentage' => $totalAmount > 0 ? round(($amount / $totalAmount) * 100, 1) : 0.0,
            ];
        }

        // Include any unexpected methods if present
        foreach ($grouped as $method => $row) {
            if (! in_array($method, $methods, true)) {
                $amount = (float) $row->total;
                $items[] = [
                    'method' => $method,
                    'amount' => $amount,
                    'count' => (int) $row->tx_count,
                    'percentage' => $totalAmount > 0 ? round(($amount / $totalAmount) * 100, 1) : 0.0,
                ];
            }
        }

        return [
            'total_amount' => $totalAmount,
            'items' => $items,
        ];
    }

    /**
     * Build sector performance table: sector, collected, target, achievement %, status.
     */
    private function buildSectorPerformance(string $period = 'month'): array
    {
        $targetMultiplier = 1;
        $start = Carbon::now()->startOfMonth();
        $end = Carbon::now()->endOfMonth();

        if ($period === 'last_month') {
            $start = Carbon::now()->subMonth()->startOfMonth();
            $end = Carbon::now()->subMonth()->endOfMonth();
        } elseif ($period === 'year') {
            $start = Carbon::now()->startOfYear();
            $end = Carbon::now()->endOfYear();
            $targetMultiplier = 12;
        } elseif ($period === 'all') {
            $start = null;
        }

        $paymentQuery = DB::table('payments')
            ->join('households', 'payments.household_id', '=', 'households.id')
            ->select(
                'households.sector_id',
                DB::raw('SUM(payments.amount) as total_collected'),
                DB::raw('COUNT(DISTINCT payments.household_id) as households_paid')
            )
            ->groupBy('households.sector_id');

        if ($start) {
            $paymentQuery->whereBetween('payments.payment_date', [$start->toDateString(), $end->toDateString()]);
        }

        $paymentsBySector = $paymentQuery->get()->keyBy('sector_id');

        $targetsBySector = DB::table('households')
            ->where('status', 'active')
            ->select(
                'sector_id',
                DB::raw('SUM(monthly_fee) as monthly_target'),
                DB::raw('COUNT(*) as active_households')
            )
            ->groupBy('sector_id')
            ->get()
            ->keyBy('sector_id');

        $sectors = Sector::orderBy('name')->get(['id', 'name', 'code', 'is_active']);

        return $sectors->map(function ($sector) use ($paymentsBySector, $targetsBySector, $targetMultiplier) {
            $paidRow = $paymentsBySector->get($sector->id);
            $targetRow = $targetsBySector->get($sector->id);

            $collected = $paidRow ? (float) $paidRow->total_collected : 0.0;
            $householdsPaid = $paidRow ? (int) $paidRow->households_paid : 0;
            $activeHouseholds = $targetRow ? (int) $targetRow->active_households : 0;
            $target = $targetRow ? ((float) $targetRow->monthly_target * $targetMultiplier) : 0.0;

            $achievement = $target > 0
                ? round(($collected / $target) * 100, 1)
                : ($collected > 0 ? 100.0 : 0.0);

            if ($target <= 0 && $collected <= 0) {
                $status = 'no_target';
            } elseif ($achievement >= 80) {
                $status = 'on_track';
            } elseif ($achievement >= 50) {
                $status = 'in_progress';
            } else {
                $status = 'behind';
            }

            return [
                'sector_id' => $sector->id,
                'sector_name' => $sector->name,
                'sector_code' => $sector->code,
                'is_active' => (bool) $sector->is_active,
                'active_households' => $activeHouseholds,
                'households_paid' => $householdsPaid,
                'collected' => $collected,
                'target' => $target,
                'achievement' => $achievement,
                'status' => $status,
            ];
        })->values()->all();
    }

    /**
     * Calculate outstanding payments (amount left and customers left for current month).
     */
    private function buildOutstandingPayments(string $monthStart, string $monthEnd): array
    {
        $activeHouseholds = Household::query()
            ->where('status', 'active')
            ->with('sector:id,name')
            ->withSum(['payments as paid_this_month' => function ($q) use ($monthStart, $monthEnd) {
                $q->whereBetween('payment_date', [$monthStart, $monthEnd]);
            }], 'amount')
            ->get(['id', 'house_code', 'customer_name', 'phone_number', 'monthly_fee', 'sector_id']);

        $totalOutstanding = 0.0;
        $totalExpected = 0.0;
        $customersLeft = 0;
        $paidCustomers = 0;
        $unpaidPreview = [];

        foreach ($activeHouseholds as $h) {
            $fee = (float) $h->monthly_fee;
            $paid = (float) ($h->paid_this_month ?? 0);
            $balance = max(0.0, $fee - $paid);

            $totalExpected += $fee;

            if ($balance > 0) {
                $totalOutstanding += $balance;
                $customersLeft++;
                if (count($unpaidPreview) < 5) {
                    $unpaidPreview[] = [
                        'id' => $h->id,
                        'house_code' => $h->house_code,
                        'customer_name' => $h->customer_name,
                        'phone_number' => $h->phone_number,
                        'sector_name' => $h->sector?->name,
                        'monthly_fee' => $fee,
                        'paid' => $paid,
                        'balance' => $balance,
                    ];
                }
            } else {
                $paidCustomers++;
            }
        }

        return [
            'amount' => round($totalOutstanding, 2),
            'expected_amount' => round($totalExpected, 2),
            'customers_left' => $customersLeft,
            'paid_customers' => $paidCustomers,
            'total_active_customers' => $activeHouseholds->count(),
            'preview' => $unpaidPreview,
        ];
    }

    /**
     * Build Top Performance Receivers leaderboard.
     */
    private function buildTopReceivers(): array
    {
        $receivers = User::query()
            ->where(function ($q) {
                $q->whereHas('roles', fn ($r) => $r->where('name', 'Receiver'))
                    ->orWhereHas('paymentsRecorded');
            })
            ->withSum('paymentsRecorded as total_collected', 'amount')
            ->withCount('paymentsRecorded as payments_count')
            ->get(['id', 'name', 'email', 'profile_photo_path', 'is_active'])
            ->sortByDesc(fn ($u) => (float) ($u->total_collected ?? 0))
            ->take(5)
            ->values();

        $topAmount = (float) ($receivers->first()?->total_collected ?? 0);

        return $receivers->map(function ($u, $idx) use ($topAmount) {
            $collected = (float) ($u->total_collected ?? 0);

            return [
                'rank' => $idx + 1,
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'profile_photo_url' => $u->profile_photo_url,
                'total_collected' => $collected,
                'payments_count' => (int) ($u->payments_count ?? 0),
                'share_pct' => $topAmount > 0 ? round(($collected / $topAmount) * 100, 1) : 0.0,
            ];
        })->all();
    }

    /**
     * Build notifications list for the Boss.
     * Returns [$notifications, $unreadCount].
     */
    private function buildNotifications(User $user): array
    {
        $items = $user->notifications()
            ->latest()
            ->take(10)
            ->get();

        $notifications = $items->map(function ($item) {
            $data = $item->data;

            return [
                'id' => $item->id,
                'type' => $data['type'] ?? 'activity',
                'priority' => $data['priority'] ?? 'normal',
                'title' => $data['title'] ?? 'Notification',
                'message' => $data['message'] ?? '',
                'link' => $data['link'] ?? '#',
                'is_read' => $item->read_at !== null,
                'created_at' => $item->created_at?->toIso8601String(),
                'time_ago' => $item->created_at?->diffForHumans() ?? 'recently',
            ];
        })->values()->all();

        $unreadCount = $user->unreadNotifications()->count();

        return [$notifications, $unreadCount];
    }
}
