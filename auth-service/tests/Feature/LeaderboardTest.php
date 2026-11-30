<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeaderboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_view_the_leaderboard(): void
    {
        $this->getJson('/api/leaderboard')
            ->assertOk()
            ->assertJsonStructure(['players']);
    }
}
