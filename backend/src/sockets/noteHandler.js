import Note from "../models/Note.js";

export const setupNoteSockets = (io) => {
  io.on("connection", (socket) => {
    socket.on("join-note", ({ noteId, user }) => {
      socket.join(noteId);
      socket.data.user = user;

      socket.to(noteId).emit("user-joined", user);
    });

    socket.on("update-title", ({ noteId, title }) => {
      socket.to(noteId).emit("title-updated", title);
    });

    socket.on("cursor-move", ({ noteId, range, user }) => {
      socket.to(noteId).emit("cursor-received", { range, user });
    });

    socket.on("disconnecting", () => {
      socket.rooms.forEach((room) => {
        socket.to(room).emit("user-left", socket.data.user);
      });
    });
  });
};
