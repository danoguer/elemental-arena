<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TwoFactorController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\FriendController;
use App\Http\Controllers\Api\MatchController;
use App\Http\Controllers\Api\MatchHistoryController;
use App\Http\Controllers\Api\LeaderboardController;

Route::middleware('web')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post(
        '/2fa/challenge',
        [TwoFactorController::class, 'challenge']
    );
});

/* by Gongarci
before it was
Route::middleware(['last.seen', 'auth:sanctum'
])->group(function () {

    Route::get('/user', function (Request $request) {
        return response()->json([
            'user' => $request->user(),
        ]);
    }); */
Route::get('/user', function (Request $request) {
    return response()->json([
        'user' => $request->user('sanctum'),
    ]);
});

Route::get(
    '/leaderboard',
    [LeaderboardController::class, 'index']
);

Route::middleware(['last.seen', 'auth:sanctum'
])->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::post('/profile/avatar', [ProfileController::class, 'avatar']);

    Route::patch('/profile/avatar/preset', [ProfileController::class, 'presetAvatar']);

    Route::get('/friends',[FriendController::class, 'index']);

    Route::post('/friends',[FriendController::class, 'store']);

    Route::delete('/friends/{friend}',[FriendController::class, 'destroy']);

    Route::middleware('auth:sanctum')->group(function () {

    Route::post(
        '/matches',
        [MatchController::class, 'store']
    );});

    Route::middleware('auth:sanctum')->group(function () {

    Route::get(
        '/match-history',
        [MatchHistoryController::class, 'index']
    );

    Route::post(
        '/match-history',
        [MatchHistoryController::class, 'store']);});


});