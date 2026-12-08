import jwt from "jsonwebtoken";

const socketAuth = (socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Not Authenticated"));
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("Socket authentication is not configured"));
  }

  try {
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    next(new Error("Invalid or expired token"));
  }
};

export default socketAuth;
