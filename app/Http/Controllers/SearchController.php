<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Collection;
use App\Models\Deposit;
use App\Models\Household;
use App\Models\Payment;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    /**
     * Perform global multi-entity search constrained by employee permissions.
     */
    public function search(Request $request): JsonResponse
    {
        $query = trim((string) $request->input('q', ''));

        // Sanitize and enforce min length
        $query = preg_replace('/[^\p{L}\p{N}\s\-\.@_]/u', '', $query);

        if (mb_strlen($query) < 2) {
            return response()->json([
                'results' => [],
                'total_count' => 0,
            ]);
        }

        $user = $request->user();
        $results = [];

        // 1. Employees Search (requires employees.view or Boss/GM)
        if ($user->can('employees.view') || $user->hasRole('Boss') || $user->hasRole('General Manager')) {
            $employees = User::with('roles')
                ->where(function ($q) use ($query) {
                    $q->where('name', 'like', "%{$query}%")
                      ->orWhere('email', 'like', "%{$query}%")
                      ->orWhere('phone_number', 'like', "%{$query}%");
                })
                ->take(5)
                ->get()
                ->map(fn ($emp) => [
                    'id' => $emp->id,
                    'category' => 'Employees',
                    'title' => $emp->name,
                    'subtitle' => $emp->email.' • '.($emp->roles->pluck('name')->first() ?? 'Staff'),
                    'url' => route('admin.users.index', ['search' => $emp->email]),
                    'badge' => $emp->is_active ? 'Active' : 'Deactivated',
                ]);

            if ($employees->isNotEmpty()) {
                $results['Employees'] = $employees;
            }
        }

        // 2. Households Search (requires households.view)
        if ($user->can('households.view') || $user->hasRole('Boss')) {
            $households = Household::with(['sector', 'cell'])
                ->where(function ($q) use ($query) {
                    $q->where('customer_name', 'like', "%{$query}%")
                      ->orWhere('house_code', 'like', "%{$query}%")
                      ->orWhere('phone_number', 'like', "%{$query}%");
                })
                ->take(5)
                ->get()
                ->map(fn ($h) => [
                    'id' => $h->id,
                    'category' => 'Households',
                    'title' => "{$h->customer_name} ({$h->house_code})",
                    'subtitle' => "Phone: ".($h->phone_number ?: 'N/A')." • Monthly: ".number_format($h->monthly_fee)." RWF",
                    'url' => route('dashboard').'#households',
                    'badge' => ucfirst($h->status),
                ]);

            if ($households->isNotEmpty()) {
                $results['Households'] = $households;
            }
        }

        // 3. Payments Search (requires payments.view)
        if ($user->can('payments.view') || $user->hasRole('Boss')) {
            $payments = Payment::with('household')
                ->where(function ($q) use ($query) {
                    $q->where('payer_name', 'like', "%{$query}%")
                      ->orWhere('payer_phone', 'like', "%{$query}%")
                      ->orWhere('momo_transaction_id', 'like', "%{$query}%");
                })
                ->take(5)
                ->get()
                ->map(fn ($p) => [
                    'id' => $p->id,
                    'category' => 'Payments',
                    'title' => number_format($p->amount)." RWF — {$p->payment_method}",
                    'subtitle' => "Payer: ".($p->payer_name ?: 'N/A')." • ".($p->momo_transaction_id ?: $p->payment_date),
                    'url' => route('dashboard').'#payments',
                    'badge' => $p->is_verified ? 'Verified' : 'Pending',
                ]);

            if ($payments->isNotEmpty()) {
                $results['Payments'] = $payments;
            }
        }

        // 4. Deposits Search (requires deposits.view)
        if ($user->can('deposits.view') || $user->hasRole('Boss')) {
            $deposits = Deposit::where(function ($q) use ($query) {
                $q->where('reference_number', 'like', "%{$query}%")
                  ->orWhere('notes', 'like', "%{$query}%");
            })
                ->take(5)
                ->get()
                ->map(fn ($d) => [
                    'id' => $d->id,
                    'category' => 'Deposits',
                    'title' => "Deposit: ".number_format($d->amount)." RWF",
                    'subtitle' => "Ref: ".($d->reference_number ?: 'N/A')." • Method: {$d->deposit_method}",
                    'url' => route('dashboard').'#deposits',
                    'badge' => ucfirst($d->status),
                ]);

            if ($deposits->isNotEmpty()) {
                $results['Deposits'] = $deposits;
            }
        }

        // 5. Collections Search (requires collections.view)
        if ($user->can('collections.view') || $user->hasRole('Boss')) {
            $collections = Collection::with('village')
                ->where(function ($q) use ($query) {
                    $q->where('notes', 'like', "%{$query}%")
                      ->orWhere('status', 'like', "%{$query}%");
                })
                ->take(5)
                ->get()
                ->map(fn ($c) => [
                    'id' => $c->id,
                    'category' => 'Collections',
                    'title' => "Collection on {$c->collection_date}",
                    'subtitle' => "Status: {$c->status} • Collected: {$c->collected_households}/{$c->total_households}",
                    'url' => route('dashboard').'#collections',
                    'badge' => ucfirst($c->status),
                ]);

            if ($collections->isNotEmpty()) {
                $results['Collections'] = $collections;
            }
        }

        // 6. Vehicles Search (requires vehicles.view)
        if ($user->can('vehicles.view') || $user->hasRole('Boss')) {
            $vehicles = Vehicle::where(function ($q) use ($query) {
                $q->where('plate_number', 'like', "%{$query}%")
                  ->orWhere('driver_name', 'like', "%{$query}%")
                  ->orWhere('model', 'like', "%{$query}%");
            })
                ->take(5)
                ->get()
                ->map(fn ($v) => [
                    'id' => $v->id,
                    'category' => 'Vehicles',
                    'title' => "{$v->plate_number} — {$v->vehicle_type}",
                    'subtitle' => "Driver: ".($v->driver_name ?: 'Unassigned')." • Model: ".($v->model ?: 'N/A'),
                    'url' => route('dashboard').'#vehicles',
                    'badge' => ucfirst($v->status),
                ]);

            if ($vehicles->isNotEmpty()) {
                $results['Vehicles'] = $vehicles;
            }
        }

        // 7. Audit Trail Search (requires audit_logs.view or Boss)
        if ($user->can('audit_logs.view') || $user->hasRole('Boss')) {
            $auditLogs = AuditLog::where(function ($q) use ($query) {
                $q->where('action', 'like', "%{$query}%")
                  ->orWhere('description', 'like', "%{$query}%");
            })
                ->take(5)
                ->get()
                ->map(fn ($a) => [
                    'id' => $a->id,
                    'category' => 'Audit Trail',
                    'title' => $a->action,
                    'subtitle' => $a->description,
                    'url' => route('dashboard').'#audit',
                    'badge' => 'Audit',
                ]);

            if ($auditLogs->isNotEmpty()) {
                $results['Audit Trail'] = $auditLogs;
            }
        }

        $totalCount = array_sum(array_map('count', $results));

        return response()->json([
            'results' => $results,
            'total_count' => $totalCount,
            'query' => $query,
        ]);
    }
}
