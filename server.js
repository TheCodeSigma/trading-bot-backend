const express = require("express");
const cors = require("cors");
const basicAuth = require("express-basic-auth");
const app = express();
const PORT = process.env.PORT || 3000;

// === BASIC AUTH ===
app.use(basicAuth({
  users: { "admin": "mypassword" }, // CHANGE these to your desired username/password
  challenge: true
}));

app.use(cors());
app.use(express.json());

// SSE clients array
let clients = [];

// SSE endpoint
app.get("/events", (req, res) => {
  res.set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive"
  });
  res.flushHeaders();

  clients.push(res);

  req.on("close", () => {
    clients = clients.filter(c => c !== res);
  });
});

// Endpoint for trading bot updates
app.post("/update", (req, res) => {
  const message = req.body.message;
  console.log("Status Update:", message);

  clients.forEach(client => {
    client.write(`data: ${JSON.stringify({ message })}\n\n`);
  });

  res.sendStatus(200);
});

// Start server
app.listen(PORT, () => {
  console.log(`SSE server running on port ${PORT}`);
});
