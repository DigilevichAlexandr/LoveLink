import "dotenv/config";
import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server as SocketServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  const { verifyToken } = await import("./src/lib/jwt");
  const { prisma } = await import("./src/lib/prisma");

  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
    path: "/api/socketio",
  });

  io.use((socket, nextFn) => {
    const token = socket.handshake.auth.token as string | undefined;
    if (!token) {
      return nextFn(new Error("Unauthorized"));
    }
    const payload = verifyToken(token);
    if (!payload) {
      return nextFn(new Error("Invalid token"));
    }
    socket.data.userId = payload.userId;
    nextFn();
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user:${userId}`);

    socket.on("join_match", async (matchId: string) => {
      const match = await prisma.match.findUnique({ where: { id: matchId } });
      if (
        match &&
        (match.user1Id === userId || match.user2Id === userId)
      ) {
        socket.join(`match:${matchId}`);
      }
    });

    socket.on("leave_match", (matchId: string) => {
      socket.leave(`match:${matchId}`);
    });

    socket.on(
      "send_message",
      async (data: { matchId: string; text: string }) => {
        try {
          const { matchId, text } = data;
          if (!matchId || !text?.trim()) return;

          const match = await prisma.match.findUnique({
            where: { id: matchId },
          });

          if (
            !match ||
            (match.user1Id !== userId && match.user2Id !== userId)
          ) {
            return;
          }

          const message = await prisma.message.create({
            data: {
              matchId,
              senderId: userId,
              text: text.trim().slice(0, 1000),
            },
          });

          const payload = {
            id: message.id,
            matchId: message.matchId,
            senderId: message.senderId,
            text: message.text,
            createdAt: message.createdAt.toISOString(),
          };

          io.to(`match:${matchId}`).emit("new_message", payload);

          const otherUserId =
            match.user1Id === userId ? match.user2Id : match.user1Id;
          io.to(`user:${otherUserId}`).emit("message_notification", {
            matchId,
            message: payload,
          });
        } catch (error) {
          console.error("Socket send_message error:", error);
        }
      }
    );

    socket.on(
      "match_notification",
      (data: { userId: string; matchId: string }) => {
        io.to(`user:${data.userId}`).emit("new_match", {
          matchId: data.matchId,
        });
      }
    );
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> LoveLink ready on http://${hostname}:${port}`);
  });
});
