const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const messages = [];

app.use(express.json());
app.use(express.static(path.join(__dirname)));

function validateMessage(payload) {
  const errors = [];
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message =
    typeof payload.message === "string" ? payload.message.trim() : "";

  if (!name) {
    errors.push("Name is required.");
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    errors.push("A valid email is required.");
  }

  if (!message) {
    errors.push("Message is required.");
  } else if (message.length > 500) {
    errors.push("Message must be 500 characters or fewer.");
  }

  return { errors, sanitized: { name, email, message } };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "contact-api" });
});

app.get("/api/messages", (_req, res) => {
  res.json({ count: messages.length, messages });
});

app.post("/api/messages", (req, res) => {
  const { errors, sanitized } = validateMessage(req.body || {});

  if (errors.length > 0) {
    res.status(400).json({ success: false, errors });
    return;
  }

  const entry = {
    id: messages.length + 1,
    ...sanitized,
    createdAt: new Date().toISOString(),
  };

  messages.push(entry);
  res.status(201).json({ success: true, data: entry });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
