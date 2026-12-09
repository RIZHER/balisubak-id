<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class EthicsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Public/EthicsGuide');
    }
}
