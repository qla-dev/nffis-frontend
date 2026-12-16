<?php

// Run from nffis-backend. Renders explicitly labelled, unsaved fixtures only.
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$out = dirname(__DIR__).'/docs/localization-review';
\Illuminate\Support\Facades\File::ensureDirectoryExists($out);
$report = new \App\Models\PdrReport;
$report->forceFill([
    'id' => 0, 'reference' => 'PDR-I18N-EXAMPLE', 'title' => 'LOCALIZATION TEST FIXTURE',
    'status' => 'draft', 'jurisdiction' => 'shared', 'perimeter_area_ha' => 12.5,
    'metadata' => ['description' => 'Original user note — preserved in every language.'],
    'results' => ['land_cover' => ['classes' => [[
        'code' => '312', 'label' => ['en' => 'Coniferous forest', 'bs' => 'Crnogorična šuma'],
        'group' => 'forest', 'area_ha' => 12.5, 'share' => 1,
    ]]]],
]);
$incident = new \App\Models\Report;
$incident->forceFill(['id' => 0, 'incident_type' => 'fire', 'status' => 'reported',
    'description' => 'LOCALIZATION TEST FIXTURE — original user content', 'jurisdiction' => 'shared',
    'created_at' => '2026-11-06 12:00:00', 'reported_at' => '2026-11-06 12:00:00', 'affected_area_ha' => 12.5,
]);
$incident->setRelation('user', new \App\Models\User(['name' => 'LOCALIZATION TEST FIXTURE']));
foreach (['bs', 'en', 'ja'] as $language) {
    file_put_contents("{$out}/{$language}-pdr-example.pdf", app(\App\Services\Pdr\PdrExportService::class)->pdf($report, $language));
    file_put_contents("{$out}/{$language}-incident-example.pdf", app(\App\Services\ReportPdfService::class)->render($incident, $language));
    echo "{$language}: PDR and incident fixture PDFs rendered\n";
}
