<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Spatie\Permission\Models\Role;

class CreateAdminUser extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'baheza:create-admin 
                            {--name= : The name of the staff member}
                            {--email= : The email address of the staff member}
                            {--password= : The staff password}
                            {--role=Boss : The role to assign (Boss, General Manager, Supervisor, Receiver, Accountant, Data Editor)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Securely provision an employee account with one of the six official Baheza roles';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $name = $this->option('name') ?: $this->ask('Employee full name');
        $email = $this->option('email') ?: $this->ask('Employee email address');
        $password = $this->option('password') ?: $this->secret('Password');
        $roleName = $this->option('role') ?: $this->choice('Select official role', [
            'Boss',
            'General Manager',
            'Supervisor',
            'Receiver',
            'Accountant',
            'Data Editor',
        ], 0);

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            'role' => $roleName,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', 'string', 'exists:roles,name'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }
            return self::FAILURE;
        }

        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'is_active' => true,
        ]);

        $user->assignRole($roleName);

        $this->info("Administrator user [{$user->email}] successfully created with role [{$roleName}].");

        return self::SUCCESS;
    }
}
