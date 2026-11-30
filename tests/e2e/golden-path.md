# Actual demo verification

The automated unit tests use mocks at external boundaries. Verify the deployed or
local Worker separately; a unit-test pass does not prove D1 or cookies work.

1. Run local setup and apply the committed D1 migration, then start the Vite/Worker server.
2. Open a fresh browser context at the configured `BETTER_AUTH_URL`.
3. Confirm that the page establishes a guest session and only then enables Run.
4. Run the bundled `hello world edge engine` example. Expect 4 words, 23 characters, and score 21.45.
5. Reload the page. Confirm that the session persists and the example remains usable.
6. Try whitespace-only text and a failed API request. Confirm visible errors instead of silent failures.
7. Check desktop and narrow mobile layouts, keyboard focus, and the expanded JSON response.
8. Confirm that the commercial roadmap does not offer a checkout. With `APP_MODE=microsaas_prod`, auth, engine, billing, and webhook operations must return 503.
9. Record the tested URL, commands, statuses, and screenshots. Do not label mocked provider tests as live sponsor proof.
