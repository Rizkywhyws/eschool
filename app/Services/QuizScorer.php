<?php

namespace App\Services;

use App\Models\Quiz;
use App\Models\QuizQuestion;

class QuizScorer
{
    /**
     * @param  list<int>  $correctIds
     * @param  list<int>  $selectedIds
     */
    public static function score(
        string $type,
        float $points,
        array $correctIds,
        array $selectedIds,
        string $multiSelectScoring,
    ): float {
        if ($correctIds === [] || $selectedIds === []) {
            return 0.0;
        }

        $hits = count(array_intersect($selectedIds, $correctIds));
        $misses = count(array_diff($selectedIds, $correctIds));

        if ($type === QuizQuestion::TYPE_MULTIPLE && $multiSelectScoring === Quiz::SCORING_PARTIAL) {
            return round($points * max(0, $hits - $misses) / count($correctIds), 2);
        }

        return $hits === count($correctIds) && $misses === 0 ? round($points, 2) : 0.0;
    }
}
