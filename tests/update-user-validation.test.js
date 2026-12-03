// Edge cases for PUT /users/:id that tests/update-user.test.js doesn't cover.

const test = require("node:test");
const assert = require("node:assert");
const request = require("supertest");

const app = require("../server");

const valid = { name: "Edge Case", email: "edge@example.com" };

test("PUT /users/:id does not treat hex or exponent ids as real ids", async () => {
  for (const id of ["0x1", "1e0", "01", "+1"]) {
    const res = await request(app).put(`/users/${id}`).send(valid);
    assert.strictEqual(res.status, 404, `id "${id}" should be 404`);
  }

  const user = await request(app).get("/users/1");
  assert.notStrictEqual(user.body.name, valid.name, "user 1 must be unchanged");
});

test("PUT /users/:id rejects an email without a domain dot", async () => {
  const res = await request(app)
    .put("/users/1")
    .send({ name: "Edge Case", email: "a@b" });

  assert.strictEqual(res.status, 400);
  assert.match(res.body.error, /email/);
});

test("PUT /users/:id still accepts a normal id and email", async () => {
  const res = await request(app).put("/users/2").send(valid);

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.id, 2);
});

test("PUT /users/:id returns 400, not a crash, when req.body is undefined", async () => {
  // Mount the router without express.json() so req.body is undefined, as it
  // is in Express 5 for a request with no body.
  const express = require("express");
  const bare = express();
  bare.use("/users", require("../routes/users"));

  const res = await request(bare).put("/users/1");

  assert.strictEqual(res.status, 400);
});
