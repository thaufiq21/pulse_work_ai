import http from "node:http";
import express from "express";
import { Server } from "socket.io";
import taskRouter from "./routes/tasks.js";
import userRouter from "./routes/users.js";
import authRouter from "./routes/auth.js";
import cors from "cors";
import mongoose from "mongoose";
import requireAuth from "./middlewares/auth.js";
import aiRouter from "./routes/ai.js";
import workspaceRouter from "./routes/workSpace.js";
import socketAuth from "./sockets/socketAuth.js";
import socketHandler from "./sockets/socketHandler.js";
import createWorkspaceHandler from "./sockets/workspaceHandler.js";
import Logger from "./config/logger.js";


const app = express();
const server = http.createServer(app);
let mongoConnectionPromise;

function connectMongo() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }

  if (!process.env.MONGO_URL) {
    return Promise.reject(new Error("MONGO_URL is not configured."));
  }

  if (!mongoConnectionPromise) {
    mongoConnectionPromise = mongoose
      .connect(process.env.MONGO_URL)
      .then((connection) => {
        Logger.info("MongoDB connected");
        return connection;
      })
      .catch((error) => {
        mongoConnectionPromise = undefined;
        throw error;
      });
  }

  return mongoConnectionPromise;
}

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};
const io = new Server(server, { cors: corsOptions });
const workspaceSockets = createWorkspaceHandler(io);

io.use((socket, next) => {
  connectMongo().then(() => socketAuth(socket, next)).catch(next);
});
socketHandler(io, workspaceSockets);
app.set("workspaceHandler", workspaceSockets);


app.use(express.json()); // Builtin middle to parse the JSON to JS objects to process the data
app.use(cors(corsOptions));

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    Logger.http("HTTP request", {
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });
  next();
});

app.use((req, res, next) => {
  if (req.path === "/api/health" || req.path === "/") return next();
  connectMongo().then(() => next()).catch(next);
});

app.get("/api/health", (req, res) => {
  res.json({
    application: "PulseWorks AI",
    status: "running",
  });
});

app.use("/api/tasks", requireAuth, taskRouter);
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/ai", requireAuth,aiRouter);
app.use("/api/workspaces", requireAuth, workspaceRouter);

app.get("/", (req, res) => {
  res.json({
    Name: "Ezhil",
  });
});

app.use((error, req, res, next) => {
  Logger.error("Unhandled request error", {
    method: req.method,
    path: req.originalUrl,
    error,
  });

  if (res.headersSent) return next(error);
  return res.status(500).json({ message: "Internal server error." });
});

export default server;

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;
  connectMongo()
    .then(() => {
      server.listen(port, "0.0.0.0", () => {
        Logger.info(`API and Socket.IO listening on port ${port}`);
      });
    })
    .catch((error) => {
      Logger.error("Could not start the application", { error });
      process.exit(1);
    });
}

