const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {

    console.log("User Connected:", socket.id);

    socket.on("join-room", roomId => {

        socket.join(roomId);

        socket.to(roomId).emit("user-joined");
    });

    socket.on("offer", data => {
        socket.to(data.roomId).emit("offer", data.offer);
    });

    socket.on("answer", data => {
        socket.to(data.roomId).emit("answer", data.answer);
    });

    socket.on("ice-candidate", data => {
        socket.to(data.roomId).emit(
            "ice-candidate",
            data.candidate
        );
    });

    socket.on("disconnect", () => {
        console.log("Disconnected");
    });
});




server.listen(3000, () => {
    console.log("Server Running on 3000");
});