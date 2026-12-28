<?php

namespace Tests\Feature\Admin;

use App\Actions\Promotions\PromoteStudents;
use App\Enums\UserRole;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PromotionTest extends TestCase
{
    use RefreshDatabase;

    public function test_excluded_decision_is_persisted_and_restored_after_reload(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $student = User::factory()->create(['role' => UserRole::Murid]);
        [$source, $targetYear] = $this->promotionSetup('X');
        $source->enrollStudents([$student->id]);

        $this->actingAs($admin)
            ->post('/admin/promotions', [
                'source_year' => '2026/2027',
                'target_year' => '2027/2028',
                'source_class' => $source->name,
                'decisions' => [[
                    'student_id' => $student->id,
                    'action' => 'exclude',
                    'target_class' => null,
                ]],
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('promotion_records', [
            'student_id' => $student->id,
            'source_academic_year_id' => $source->academic_year_id,
            'action' => 'exclude',
            'processed_marker' => true,
        ]);

        $this->get('/admin/promotions?source_year=2026%2F2027&target_year=2027%2F2028&source_class='.urlencode($source->name))
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/promotions')
                ->where('roster.0.action', 'exclude')
                ->where('roster.0.processed', true),
            );

        $this->assertDatabaseCount('promotion_batches', 1);
    }

    public function test_graduation_closes_active_class_membership_and_preserves_history(): void
    {
        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $student = User::factory()->create(['role' => UserRole::Murid]);
        [$source, $targetYear] = $this->promotionSetup('XII');
        $source->enrollStudents([$student->id]);

        app(PromoteStudents::class)->handle(
            $source,
            $targetYear,
            [['student_id' => $student->id, 'action' => 'graduate']],
            $admin->id,
        );

        $this->assertDatabaseHas('class_members', [
            'school_class_id' => $source->id,
            'student_id' => $student->id,
            'status' => 'graduated',
            'active_marker' => null,
        ]);
        $this->assertDatabaseCount('class_members', 1);
        $this->assertSame(0, $source->activeStudents()->count());
        $this->assertDatabaseHas('promotion_records', [
            'student_id' => $student->id,
            'action' => 'graduate',
            'processed_marker' => true,
        ]);
    }

    /** @return array{SchoolClass, AcademicYear} */
    private function promotionSetup(string $level): array
    {
        $sourceYear = AcademicYear::create(['name' => '2026/2027']);
        $targetYear = AcademicYear::create(['name' => '2027/2028']);
        $source = SchoolClass::create([
            'academic_year_id' => $sourceYear->id,
            'name' => "{$level} RPL 1",
            'level' => $level,
        ]);

        return [$source, $targetYear];
    }
}
