<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'first_name' => 'Rammis',
            'last_name' => 'Admin',
            'email' => 'admin@rammisbank.com',
            'password' => Hash::make('password'),
            'role' => 'rammis_admin',
            'username' => 'rammis_admin', // Add this required field
            'phone' => '+251911223344',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $this->command->info('Admin user created successfully!');
        $this->command->info('Email: admin@rammisbank.com');
        $this->command->info('Password: password');
        $this->command->info('Username: rammis_admin');
    }
}
