<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\UserController;
use App\Models\AuditLog;
use App\Models\Collection;
use App\Models\Deposit;
use App\Models\Household;
use App\Models\Payment;
use App\Models\ReceiverDebt;
use App\Models\Sector;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OperationsController extends Controller
{
    /**
     * Sectors overview & performance breakdown.
     */
    public function sectors(Request $request): Response
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['Boss', 'General Manager', 'Supervisor', 'Accountant']) || $user->can('sectors.view'),
            403
        );

        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $monthEnd = Carbon::now()->endOfMonth()->toDateString();

        $paymentsBySector = DB::table('payments')
            ->join('households', 'payments.household_id', '=', 'households.id')
            ->whereBetween('payments.payment_date', [$monthStart, $monthEnd])
            ->select(
                'households.sector_id',
                DB::raw('SUM(payments.amount) as collected'),
                DB::raw('COUNT(DISTINCT payments.household_id) as households_paid')
            )
            ->groupBy('households.sector_id')
            ->get()
            ->keyBy('sector_id');

        $sectors = Sector::withCount([
            'cells',
            'households',
            'households as active_households_count' => fn ($q) => $q->where('status', 'active'),
        ])
            ->orderBy('name')
            ->get()
            ->map(function ($sector) use ($paymentsBySector) {
                $target = (float) $sector->households()->where('status', 'active')->sum('monthly_fee');
                $paid = $paymentsBySector->get($sector->id);
                $collected = $paid ? (float) $paid->collected : 0.0;
                $householdsPaid = $paid ? (int) $paid->households_paid : 0;
                $achievement = $target > 0 ? round(($collected / $target) * 100, 1) : ($collected > 0 ? 100.0 : 0.0);

                return [
                    'id' => $sector->id,
                    'name' => $sector->name,
                    'code' => $sector->code,
                    'is_active' => (bool) $sector->is_active,
                    'cells_count' => $sector->cells_count,
                    'households_count' => $sector->households_count,
                    'active_households_count' => $sector->active_households_count,
                    'households_paid' => $householdsPaid,
                    'target' => $target,
                    'collected' => $collected,
                    'achievement' => $achievement,
                ];
            });

        return Inertia::render('Operations/Sectors', [
            'sectors' => $sectors,
        ]);
    }

    /**
     * Waste collections schedule & progress.
     */
    public function collections(Request $request): Response
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['Boss', 'General Manager', 'Supervisor', 'Receiver', 'Accountant']) || $user->can('collections.view'),
            403
        );

        $statusFilter = $request->query('status', 'all');

        $query = Collection::with(['village.cell.sector', 'supervisor:id,name'])
            ->latest('collection_date')
            ->latest('id');

        if (in_array($statusFilter, ['scheduled', 'in_progress', 'completed'], true)) {
            $query->where('status', $statusFilter);
        }

        $collections = $query->paginate(15)->through(fn ($c) => [
            'id' => $c->id,
            'collection_date' => $c->collection_date?->toDateString(),
            'status' => $c->status,
            'total_households' => $c->total_households,
            'collected_households' => $c->collected_households,
            'village_name' => $c->village?->name,
            'cell_name' => $c->village?->cell?->name,
            'sector_name' => $c->village?->cell?->sector?->name,
            'supervisor_name' => $c->supervisor?->name,
            'notes' => $c->notes,
        ])->withQueryString();

        $summary = [
            'total' => Collection::count(),
            'completed' => Collection::where('status', 'completed')->count(),
            'in_progress' => Collection::where('status', 'in_progress')->count(),
            'scheduled' => Collection::where('status', 'scheduled')->count(),
        ];

        return Inertia::render('Operations/Collections', [
            'collections' => $collections,
            'summary' => $summary,
            'statusFilter' => $statusFilter,
        ]);
    }

    /**
     * Payments & outstanding household balances.
     */
    public function payments(Request $request): Response
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['Boss', 'General Manager', 'Accountant', 'Receiver', 'Data Editor']) || $user->can('payments.view'),
            403
        );

        $tab = $request->query('tab', 'all');
        $method = $request->query('method', 'all');

        $paymentsQuery = Payment::with(['household.sector', 'receiver:id,name'])
            ->latest('payment_date')
            ->latest('id');

        if (in_array($method, ['cash', 'momo'], true)) {
            $paymentsQuery->where('payment_method', $method);
        }

        $payments = $paymentsQuery->paginate(15)->through(fn ($p) => [
            'id' => $p->id,
            'amount' => (float) $p->amount,
            'payment_method' => $p->payment_method,
            'momo_transaction_id' => $p->momo_transaction_id,
            'payer_name' => $p->payer_name ?: $p->household?->customer_name,
            'payer_phone' => $p->payer_phone ?: $p->household?->phone_number,
            'house_code' => $p->household?->house_code,
            'sector_name' => $p->household?->sector?->name,
            'receiver_name' => $p->receiver?->name,
            'payment_date' => $p->payment_date?->toDateString(),
            'is_verified' => (bool) $p->is_verified,
        ])->withQueryString();

        // Outstanding active households for the current month
        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $monthEnd = Carbon::now()->endOfMonth()->toDateString();

        $outstandingHouseholds = Household::query()
            ->where('status', 'active')
            ->with(['sector:id,name', 'cell:id,name', 'village:id,name'])
            ->withSum(['payments as paid_this_month' => function ($q) use ($monthStart, $monthEnd) {
                $q->whereBetween('payment_date', [$monthStart, $monthEnd]);
            }], 'amount')
            ->get()
            ->map(function ($h) {
                $fee = (float) $h->monthly_fee;
                $paid = (float) ($h->paid_this_month ?? 0);
                $balance = max(0.0, $fee - $paid);

                return [
                    'id' => $h->id,
                    'house_code' => $h->house_code,
                    'customer_name' => $h->customer_name,
                    'phone_number' => $h->phone_number,
                    'sector_name' => $h->sector?->name,
                    'cell_name' => $h->cell?->name,
                    'village_name' => $h->village?->name,
                    'monthly_fee' => $fee,
                    'paid_this_month' => $paid,
                    'balance' => $balance,
                ];
            })
            ->filter(fn ($h) => $h['balance'] > 0)
            ->values();

        $summary = [
            'total_collected' => (float) Payment::sum('amount'),
            'momo_total' => (float) Payment::where('payment_method', 'momo')->sum('amount'),
            'cash_total' => (float) Payment::where('payment_method', 'cash')->sum('amount'),
            'outstanding_total' => round((float) $outstandingHouseholds->sum('balance'), 2),
            'customers_left' => $outstandingHouseholds->count(),
        ];

        return Inertia::render('Operations/Payments', [
            'payments' => $payments,
            'outstandingHouseholds' => $outstandingHouseholds,
            'summary' => $summary,
            'activeTab' => $tab === 'outstanding' ? 'outstanding' : 'all',
            'methodFilter' => $method,
        ]);
    }

    /**
     * Financial & operational analytics reports.
     */
    public function reports(Request $request): Response
    {
        $user = $request->user();
        abort_unless(
            $user->hasAnyRole(['Boss', 'General Manager', 'Accountant', 'Supervisor']) || $user->can('reports.view'),
            403
        );

        $totalPayments = (float) Payment::sum('amount');
        $verifiedPayments = (float) Payment::where('is_verified', true)->sum('amount');
        $verifiedDeposits = (float) Deposit::where('status', 'verified')->sum('amount');
        $pendingDeposits = (float) Deposit::where('status', 'pending')->sum('amount');
        $pendingDebts = (float) ReceiverDebt::where('status', 'pending')->sum('amount');

        $monthlySummary = Payment::query()
            ->whereBetween('payment_date', [Carbon::now()->subMonths(5)->startOfMonth()->toDateString(), Carbon::now()->endOfMonth()->toDateString()])
            ->get(['amount', 'payment_method', 'payment_date']);

        $byMonth = [];
        for ($i = 5; $i >= 0; $i--) {
            $dt = Carbon::now()->subMonths($i)->startOfMonth();
            $key = $dt->format('Y-m');
            $byMonth[$key] = [
                'month_key' => $key,
                'month_num' => (int) $dt->format('n'),
                'year' => (int) $dt->format('Y'),
                'cash' => 0.0,
                'momo' => 0.0,
                'total' => 0.0,
                'count' => 0,
            ];
        }

        foreach ($monthlySummary as $p) {
            $key = Carbon::parse($p->payment_date)->format('Y-m');
            if (! isset($byMonth[$key])) {
                continue;
            }
            $amt = (float) $p->amount;
            if ($p->payment_method === 'momo') {
                $byMonth[$key]['momo'] += $amt;
            } else {
                $byMonth[$key]['cash'] += $amt;
            }
            $byMonth[$key]['total'] += $amt;
            $byMonth[$key]['count'] += 1;
        }

        $recentAudit = AuditLog::with('user:id,name')
            ->latest('id')
            ->take(10)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'user_name' => $log->user?->name ?? 'System',
                'time_ago' => $log->created_at?->diffForHumans() ?? 'recently',
            ]);

        return Inertia::render('Operations/Reports', [
            'financials' => [
                'total_payments' => $totalPayments,
                'verified_payments' => $verifiedPayments,
                'verified_deposits' => $verifiedDeposits,
                'pending_deposits' => $pendingDeposits,
                'pending_debts' => $pendingDebts,
            ],
            'monthlyReport' => array_values($byMonth),
            'recentAudit' => $recentAudit,
            'pendingDepositsList' => Deposit::with(['receiver:id,name','village:id,name','collection:id,collection_date'])->where('status','pending')->latest()->take(100)->get(),
        ]);
    }

    /**
     * Company & system settings (Boss).
     */
    public function settings(Request $request): Response
    {
        abort_unless($request->user()->hasRole('Boss'), 403);

        $roleCounts = [];
        foreach (UserController::OFFICIAL_ROLES as $roleName) {
            $roleCounts[$roleName] = User::role($roleName)->count();
        }

        return Inertia::render('Operations/Settings', [
            'roleCounts' => $roleCounts,
            'stats' => [
                'total_employees' => User::count(),
                'active_sectors' => Sector::where('is_active', true)->count(),
                'total_households' => Household::count(),
            ],
        ]);
    }

    /**
     * Update Boss language/preference settings.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        abort_unless($request->user()->hasRole('Boss'), 403);

        $validated = $request->validate([
            'locale' => ['required', 'string', 'in:rw,en'],
        ]);

        $user = $request->user();
        $user->locale = $validated['locale'];
        $user->save();

        session(['locale' => $validated['locale']]);

        return back()->with(
            'success',
            $validated['locale'] === 'rw'
                ? 'Igenamiterere ryabitswe neza.'
                : 'Settings saved successfully.'
        );
    }
}
