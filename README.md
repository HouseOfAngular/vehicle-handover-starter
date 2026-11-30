# Dealership

NestJS backend and Angular frontend.

## Recruitment task

This repository is the starting point of a recruitment task. The task itself (in Polish)
is in [BRIEF.md](BRIEF.md): what to deliver, the API contract to keep, how to hand the work
in, and the transcript of the client meeting the requirements come from.

1. Check the requirements below and run `./test.sh`. It should pass before you change anything.
2. Read `BRIEF.md` in full, including the meeting transcript at the end.
3. Look at the vehicle module (`backend/src/vehicle/`, `frontend/src/app/vehicles/`). It shows
   how code is written in this project, and your work should follow it.
4. Do the task in the order of the deliverables listed in the brief, committing as you go.
5. Before handing in, make sure `./test.sh` passes.

To hand the work in, push it to a public GitHub repository of your own (a fork of this one is
fine) and send us the link.

## Requirements

- Node.js 22.22.3 or newer 22.x (or 24.15+), with npm. Nothing else is needed.

With nvm, `nvm install && nvm use` in the repository root picks the version from `.nvmrc`.
`./run.sh` and `./test.sh` check the Node.js version first and stop with an error if it is
not supported. On the first run they install the dependencies of `backend/` and `frontend/`
(`npm ci`), so no separate install step is needed.

## Running

```bash
./run.sh
```

- Frontend: http://localhost:4200
- Backend API: http://localhost:8080/api (the frontend dev server proxies `/api` to it)

The database is an in-memory SQLite instance (better-sqlite3), recreated on every start. Its schema
and seed data come from the TypeORM migrations in `backend/src/database/migrations/`; create a new
one with `npm run migration:create -- src/database/migrations/<name>` in `backend/` and add it to
`backend/src/database/migrations/index.ts`.

Stop both applications with `Ctrl+C`.

## Backend conventions

The vehicle module (`backend/src/vehicle/`) shows them all; these are the rules that are easy to miss:

- **Request DTOs.** Every field needs one JSON reader: `@JsonString()`, `@JsonInteger()`,
  `@JsonBoolean()`, `@JsonEnum()` or `@JsonDate()` (`backend/src/validation/json-types.ts`). A field
  without one is silently left out and is always `null`. Validation rules go below it (`@NotBlank()`,
  `@NotNull()`, `@Size()`, `@Pattern()` from `validation/constraints.ts`, or your own). Controllers
  take the body with `@RequestBody()` and path ids with `ParseIdPipe`.
- **Errors.** Throw `NotFoundException` or `ConflictException` from `@nestjs/common` for 404 and 409.
  A rule broken across fields that a service checks (e.g. one date before another) is a 400: throw
  `RequestValidationException` with `{ field, message }` errors so the body matches the other
  validation errors. `ProblemDetailFilter` turns all of them into problem detail responses.
- **Schema.** Every table change is a migration added to `backend/src/database/migrations/index.ts`.
  On start the backend compares the entities with the schema the migrations built and stops with
  the missing SQL if they differ, so an entity must describe its columns exactly as the migration
  does, including defaults, unique constraints (`@Unique`) and foreign keys (`@ManyToOne` with
  `@JoinColumn`). A boolean default is `default: 0` (or `1`) in the migration and `default: false`
  (or `true`) in the entity, because SQLite stores booleans as numbers.
- **Tests.** Tests that start the database must register every entity a tested entity points to
  (e.g. `TypeOrmModule.forFeature([Vehicle, Child])`), otherwise TypeORM reports missing metadata.

## Tests

```bash
./test.sh
```

Runs the backend tests (`npm test` in `backend/`: Jest unit tests in `src/**/*.spec.ts` and HTTP
end-to-end tests in `test/**/*.e2e-spec.ts`) and the frontend tests (`npm test` in `frontend/`).
Both parts always run and a summary of both is printed at the end. The script exits with a non-zero code if any test fails.
