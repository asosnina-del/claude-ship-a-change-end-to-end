# Notes: PUT /users/:id

## Plan
I read `tests/update-user.test.js` first and planned against exactly what it
checks: a successful update returns 200 with the new `name` and `email`, an
unknown id returns 404, and a missing field returns 400. The third test uses
user 1, which exists, so the 400 has to come from validation and not from the
lookup. That is why the route validates the body before it looks the user up.
The plan was written in plan mode and approved before any code changed. The
update goes through `db/store.js` like the other routes do: a new `updateUser`
that reuses `getUserById`.

## Model choice
The plan and the first implementation were done with Claude Opus 5.5. The
review, the follow-up fix and the CI fix were done with Claude Sonnet 5.5. I
did not benchmark the two against each other, so this records which model did
which step and is not a claim about which one is better.

## Commit split
One logical change per commit:
1. `Add updateUser helper to the data store`: `db/store.js` only.
2. `Add PUT /users/:id endpoint`: the route, its validation and the 404.
3. `Tighten PUT /users/:id id and email validation`: the two review fixes,
   plus `tests/update-user-validation.test.js`.
4. This file, added to fix the failing CI check.

I ran `npm test` after each of the first two commits. To get a clean result for
commit 1, I stashed the route change so that run covered only the store change.

## What the review caught
- `Number()` parsed ids like `0x1` and `1e0` as user 1, so a malformed id could
  modify that user. I reproduced it with a failing test, then restricted PUT to
  plain decimal ids and made everything else a 404.
- The email check accepted `a@b`. It now requires a dot in the domain.
- The 404 test in the provided test file also passes with no route at all,
  because Express's default 404 satisfies it. The malformed-id 404s are covered
  by the new test file instead.

Not changed: `GET /users/:id` still uses `Number()`, so `GET /users/0x1`
returns user 1. POST validation is also still looser than PUT.
