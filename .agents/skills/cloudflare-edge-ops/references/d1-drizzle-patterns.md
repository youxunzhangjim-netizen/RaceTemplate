# D1 + Drizzle ORM Patterns

- Generate migrations with `npm run db:generate` and apply locally via `npm run db:migrate:local`.
- Never edit previously applied SQL files in `drizzle/`; always generate a new forward migration.
- Keep `src/db/seed.ts` deterministic and idempotent for zero-friction hackathon judging.
