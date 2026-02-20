norazajzon@Noras-MacBook-Pro ~ % openssl rand -base64 32
EmyDogpdYAoiTKeeCMOiBO04bWMDFTOkyuIdeQ2J0aY=
norazajzon@Noras-MacBook-Pro ~ % cd fitness-instructor-rater 
norazajzon@Noras-MacBook-Pro fitness-instructor-rater % cd fitrate 
norazajzon@Noras-MacBook-Pro fitrate % npx prisma migrate dev --name init
Loaded Prisma config from prisma.config.ts.

Prisma schema loaded from prisma/schema.prisma.
Datasource "db": PostgreSQL database "neondb", schema "public" at "ep-fragrant-river-aknba4kr-pooler.c-3.us-west-2.aws.neon.tech"

Applying migration `20260220055135_init`

The following migration(s) have been created and applied from new schema changes:

prisma/migrations/
  └─ 20260220055135_init/
    └─ migration.sql

Your database is now in sync with your schema.

norazajzon@Noras-MacBook-Pro fitrate % npm run dev

> fitrate@0.1.0 dev
> next dev

▲ Next.js 16.1.6 (Turbopack)
- Local:         http://localhost:3000
- Network:       http://192.168.1.7:3000
- Environments: .env

✓ Starting...
✓ Ready in 590ms
(node:27743) Warning: SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases for 'verify-full'.
In the next major version (pg-connection-string v3.0.0 and pg v9.0.0), these modes will adopt standard libpq semantics, which have weaker security guarantees.

To prepare for this change:
- If you want the current behavior, explicitly use 'sslmode=verify-full'
- If you want libpq compatibility now, use 'uselibpqcompat=true&sslmode=require'

See https://www.postgresql.org/docs/current/libpq-ssl.html for libpq SSL mode definitions.
(Use `node --trace-warnings ...` to show where the warning was created)
 GET / 200 in 1592ms (compile: 998ms, render: 594ms)
 GET /api/auth/session 200 in 754ms (compile: 742ms, render: 13ms)
 GET /search 200 in 204ms (compile: 197ms, render: 7ms)
 GET /api/instructors?q= 200 in 166ms (compile: 66ms, render: 100ms)
 GET /api/instructors?q= 200 in 480ms (compile: 69ms, render: 411ms)

1. Change the style. For light mode: the accent color should be orange and the background should be white with black text as primary text. For dark mode, make the accent color a darker orange, the background is a dark gray/black, with white text for primary. 
2. For instructor Gym/Studio have a suggestion for past gyms that have been added. 
3. Reviews should include the following:
- Type of fitness: yoga, strength, bodybuilding, swimming, etc...
- For each type that might have unique questions, add a specfic question. Like if its yoga, have a selection if it is heated or not. If it is heated they should be able to give a qualitative measure of how hot (not hot enough, less hot than usual, perfect heat, ... way too hot). An instructor with many reviews should have an average of these questions. 