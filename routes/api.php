<?php

use App\Http\Controllers\OrderController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/payment', [OrderController::class, 'webhook'])->name('webhooks.payment');