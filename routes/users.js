const express = require("express");
const store = require("../db/store");

const router = express.Router();

// GET /users — list every user
router.get("/", (req, res) => {
  res.json(store.getAllUsers());
});

// GET /users/:id — fetch a single user, or 404 if it doesn't exist
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = store.getUserById(id);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(user);
});

// POST /users — create a user; name and email are required
router.post("/", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }

  const user = store.createUser({ name, email });
  res.status(201).json(user);
});

// PUT /users/:id — update a user; name and email are required and validated
router.put("/:id", (req, res) => {
  // Only plain decimal ids count; Number() would also accept "0x1" or "1e0".
  if (!/^[1-9]\d*$/.test(req.params.id)) {
    return res.status(404).json({ error: "User not found" });
  }

  const id = Number(req.params.id);
  // req.body is undefined when no body parser ran or the request had no body.
  const { name, email } = req.body || {};

  if (name === undefined || email === undefined) {
    return res.status(400).json({ error: "name and email are required" });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    !name.trim() ||
    !email.trim()
  ) {
    return res
      .status(400)
      .json({ error: "name and email must be non-empty strings" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: "email must be a valid email address" });
  }

  const user = store.updateUser(id, { name: name.trim(), email: email.trim() });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(user);
});

module.exports = router;
