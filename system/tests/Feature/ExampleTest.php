<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * Guests opening the site are sent to the login page.
     *
     * @return void
     */
    public function testGuestIsRedirectedToLogin()
    {
        $this->get('/')->assertRedirect('/login');
    }

    /**
     * The cache-clear page must not be usable without the secret token.
     *
     * @return void
     */
    public function testClearCacheRequiresToken()
    {
        config(['app.cache_clear_token' => 'test-secret']);

        $this->get('/clear-cache')->assertNotFound();
        $this->get('/clear-cache?token=wrong')->assertNotFound();
    }
}
