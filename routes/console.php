<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::command('actividades:actualizar-estados')
    ->everyMinute()
    ->withoutOverlapping();

// 🆕 Backup diario a la 01:00 AM
Schedule::command('backup:diario')
    ->dailyAt('01:00')
    ->timezone('Asia/Kabul')
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();