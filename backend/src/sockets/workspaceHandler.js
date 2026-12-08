import mongoose from "mongoose";
import WsUserMap from "../models/wsUserMap.js";

const userRoom = (userId) => `user:${userId}`;
const workspaceRoom = (workspaceId) => `workspace:${workspaceId}`;

const workspaceHandler = (io) => {
  if (!io) {
    throw new Error("Socket.IO server instance is required.");
  }

  const validateWorkspaceId = (workspaceId) => {
    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
      throw new Error("A valid workspace ID is required.");
    }
  };

  const joinRoom = async (userId, workspaceId) => {
    validateWorkspaceId(workspaceId);

    const isMapped = await WsUserMap.exists({ userId, workspaceId });
    if (!isMapped) {
      throw new Error("User is not mapped to the workspace.");
    }

    await io.in(userRoom(userId)).socketsJoin(workspaceRoom(workspaceId));
  };

  const leaveRoom = async (userId, workspaceId) => {
    validateWorkspaceId(workspaceId);

    const isMapped = await WsUserMap.exists({ userId, workspaceId });
    if (isMapped) {
      throw new Error(
        "Remove the user's workspace mapping before removing their room access."
      );
    }

    await io.in(userRoom(userId)).socketsLeave(workspaceRoom(workspaceId));
  };

  const broadcastEvent = (workspaceId, eventType, metadata) => {
    validateWorkspaceId(workspaceId);
    if (typeof eventType !== "string" || !eventType.trim()) {
      throw new Error("An event name is required.");
    }

    io.to(workspaceRoom(workspaceId)).emit(eventType, metadata);
  };

  return { joinRoom, leaveRoom, broadcastEvent };
};

export default workspaceHandler;
