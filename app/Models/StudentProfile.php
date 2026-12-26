<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nis', 'nisn', 'phone', 'major'])]
class StudentProfile extends Model {}
