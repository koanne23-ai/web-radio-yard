const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.status(200).send("ok"));

io.on("connection", (socket) => {
  socket.on("join", ({ channel, name } = {}) => {
    if (socket.data.channel) return;
    const room = String(channel || "");
    if (!/^crane-(?:[1-9]|1[0-6])$/.test(room)) return;
    const cleanName = String(name || "작업자").trim().slice(0, 20) || "작업자";
    const peers = [...(io.sockets.adapter.rooms.get(room) || [])]
      .filter((id) => id !== socket.id)
      .map((id) => ({ id, name: io.sockets.sockets.get(id)?.data.name || "작업자" }));
    socket.data.channel = room;
    socket.data.name = cleanName;
    socket.join(room);
    socket.emit("joined", { selfId: socket.id, peers });
    socket.to(room).emit("peer-joined", { id: socket.id, name: cleanName });
    io.to(room).emit("roster", getRoster(room));
  });

  socket.on("signal", ({ to, data } = {}) => {
    if (!socket.data.channel || typeof to !== "string") return;
    const target = io.sockets.sockets.get(to);
    if (!target || target.data.channel !== socket.data.channel) return;
    io.to(to).emit("signal", { from: socket.id, data });
  });

  socket.on("talking", (active) => {
    if (socket.data.channel) socket.to(socket.data.channel).emit("talking", {
      id: socket.id, name: socket.data.name, active: Boolean(active)
    });
  });

  socket.on("disconnect", () => {
    const room = socket.data.channel;
    if (room) {
      socket.to(room).emit("peer-left", { id: socket.id });
      setTimeout(() => io.to(room).emit("roster", getRoster(room)), 50);
    }
  });
});

function getRoster(room) {
  return [...(io.sockets.adapter.rooms.get(room) || [])].map((id) => ({
    id, name: io.sockets.sockets.get(id)?.data.name || "작업자"
  }));
}

server.listen(PORT, "0.0.0.0", () => console.log("WEB RADIO listening on " + PORT));
