<?php
// database/seeders/ApiKeySeeder.php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\ApiKey;

class ApiKeySeeder extends Seeder
{
    public function run(): void
    {
        $keyPair = ApiKey::generateKeyPair();
        
        ApiKey::create([
            'name' => 'Rammis Mobile App',
            'key' => $keyPair['key'],
            'secret' => $keyPair['secret'],
            'is_active' => true,
        ]);

        $this->command->info('API Key created:');
        $this->command->info('Key: ' . $keyPair['key']);
        $this->command->info('Secret: ' . $keyPair['secret']);
        $this->command->info('Store these securely!');
    }
}