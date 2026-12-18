<?php

declare(strict_types=1);

/*
 * Imprint data, verbatim from David (PROMPT 18.1). Only add fields David supplies; never placeholders.
 * Still missing for a UG (haftungsbeschränkt), see docs/USER_ACTIONS.md D1: managing director, register court and
 * number, VAT ID if any, and whether a second fast contact route is needed.
 */
return [
    'company' => 'Clear-Media UG (haftungsbeschränkt)',
    'street' => 'Europaring 90',
    'city' => '53757 Sankt Augustin',
    'country' => ['de' => 'Deutschland', 'en' => 'Germany'],
    'email' => 'contact@nyronclient.com',
    // Further lines as label => value, once David supplies them, e.g. 'Registergericht' => '...'.
    'extra' => [],
    'status' => 'draft',
    'approved_at' => null,
];
