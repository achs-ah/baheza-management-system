<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Clear cached permissions before updating them.
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        /*
        |--------------------------------------------------------------------------
        | 1. Official Permission Catalog
        |--------------------------------------------------------------------------
        | 45 permissions for the six official Baheza roles.
        */

        $officialPermissions = [

            // Dashboard
            'dashboard.view',

            // Sectors
            'sectors.view',
            'sectors.create',
            'sectors.update',
            'sectors.deactivate',

            // Employees
            'employees.view',
            'employees.create',
            'employees.update',
            'employees.deactivate',
            'employees.assign',
            'employees.transfer',

            // Role assignment
            'roles.assign',

            // Households
            'households.view',
            'households.create',
            'households.update',
            'households.move_out',
            'households.transfer',
            'households.mark_vacant',

            // Payments
            'payments.view',
            'payments.record',
            'payments.update',
            'payments.history',

            // Collections
            'collections.view',
            'collections.manage',
            'collections.record',
            'collections.complete',

            // Deposits
            'deposits.view',
            'deposits.record',
            'deposits.verify',

            // Reconciliation
            'reconciliation.view',
            'reconciliation.manage',
            'reconciliation.record_discrepancy',

            // Extra charges
            'extra_charges.view',
            'extra_charges.create',
            'extra_charges.approve',

            // Reports
            'reports.view',
            'reports.export',

            // Payroll
            'payroll.view',
            'payroll.prepare',
            'payroll.sign',

            // Recruitment
            'recruitment.view',
            'recruitment.manage',

            // Vehicles
            'vehicles.view',
            'vehicles.manage',

            // Audit logs
            'audit_logs.view',
            'customer_reports.create',
        ];

        foreach ($officialPermissions as $permissionName) {
            Permission::firstOrCreate([
                'name' => $permissionName,
                'guard_name' => 'web',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | 2. BOSS
        |--------------------------------------------------------------------------
        | Highest company authority.
        | Views company-wide information, manages employees and roles,
        | and signs payroll.
        */

        $boss = Role::firstOrCreate([
            'name' => 'Boss',
            'guard_name' => 'web',
        ]);

        $boss->syncPermissions([

            // Dashboard
            'dashboard.view',

            // Company-wide visibility
            'sectors.view',
            'employees.view',
            'households.view',
            'payments.view',
            'payments.history',
            'collections.view',
            'deposits.view',
            'reconciliation.view',
            'extra_charges.view',
            'reports.view',
            'reports.export',
            'payroll.view',
            'recruitment.view',
            'vehicles.view',
            'audit_logs.view',

            // Employee management
            'employees.create',
            'employees.update',
            'employees.deactivate',
            'employees.assign',
            'employees.transfer',

            // Role management
            'roles.assign',

            // Payroll approval
            'payroll.sign',
        ]);

        /*
        |--------------------------------------------------------------------------
        | 3. GENERAL MANAGER
        |--------------------------------------------------------------------------
        | Manages employees, recruitment, vehicles and operations.
        | Can assign authorized employee roles, but cannot appoint a Boss
        | or another General Manager.
        */

        $gm = Role::firstOrCreate([
            'name' => 'General Manager',
            'guard_name' => 'web',
        ]);

        $gm->syncPermissions([

            'dashboard.view',

            // Company-wide employee and sector visibility
            'sectors.view',
            'employees.view',

            // Employee management
            'employees.create',
            'employees.update',
            'employees.deactivate',
            'employees.assign',
            'employees.transfer',

            // Role assignment
            'roles.assign',

            // Operational visibility
            'collections.view',
            'deposits.view',

            // Reports
            'reports.view',
            'reports.export',

            // Recruitment
            'recruitment.view',
            'recruitment.manage',

            // Vehicles
            'vehicles.view',
            'vehicles.manage',
        ]);

        /*
        |--------------------------------------------------------------------------
        | 4. SUPERVISOR
        |--------------------------------------------------------------------------
        | Manages assigned areas, households, collections and extra charges.
        */

        $supervisor = Role::firstOrCreate([
            'name' => 'Supervisor',
            'guard_name' => 'web',
        ]);

        $supervisor->syncPermissions([

            'dashboard.view',

            // Area visibility
            'sectors.view',

            // Households
            'households.view',
            'households.create',
            'households.update',

            // Collections
            'collections.view',
            'collections.manage',
            'collections.complete',

            // Extra charges
            'extra_charges.view',
            'extra_charges.create',
            'extra_charges.approve',

            // Reports
            'reports.view',
        ]);

        /*
        |--------------------------------------------------------------------------
        | 5. RECEIVER
        |--------------------------------------------------------------------------
        | Records customer payments, collections and deposits.
        | Cannot verify own deposits.
        */

        $receiver = Role::firstOrCreate([
            'name' => 'Receiver',
            'guard_name' => 'web',
        ]);

        $receiver->syncPermissions([

            'dashboard.view',

            // Assigned households
            'households.view',

            // Customer payments
            'payments.view',
            'payments.record',
            'payments.history',

            // Collections
            'collections.view',
            'collections.record',

            // Deposits
            'deposits.view',
            'deposits.record',
            'extra_charges.view',
            'reports.view',
            'customer_reports.create',

        ]);

        /*
        |--------------------------------------------------------------------------
        | 6. ACCOUNTANT
        |--------------------------------------------------------------------------
        | Handles financial verification and reconciliation.
        | Prepares payroll but cannot sign it.
        */

        $accountant = Role::firstOrCreate([
            'name' => 'Accountant',
            'guard_name' => 'web',
        ]);

        $accountant->syncPermissions([

            'dashboard.view',

            // Financial visibility
            'sectors.view',
            'payments.view',
            'payments.history',
            'collections.view',

            // Deposits
            'deposits.view',
            'deposits.verify',

            // Reconciliation
            'reconciliation.view',
            'reconciliation.manage',
            'reconciliation.record_discrepancy',

            // Reports
            'reports.view',
            'reports.export',

            // Payroll preparation
            'payroll.view',
            'payroll.prepare',

        ]);

        /*
        |--------------------------------------------------------------------------
        | 7. DATA EDITOR
        |--------------------------------------------------------------------------
        | Manages household information and permitted payment corrections.
        */

        $dataEditor = Role::firstOrCreate([
            'name' => 'Data Editor',
            'guard_name' => 'web',
        ]);

        $dataEditor->syncPermissions([

            'dashboard.view',

            // Household records
            'households.view',
            'households.create',
            'households.update',
            'households.move_out',
            'households.transfer',
            'households.mark_vacant',

            // Payment information
            'payments.view',
            'payments.history',
            'payments.update',

        ]);

        // Clear cached permissions after all changes.
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
