import mongoose from "mongoose";

const wsUserMapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
  },
  { timestamps: true }
);

wsUserMapSchema.index({ userId: 1, workspaceId: 1 }, { unique: true });

const WsUserMap = mongoose.model("WsUserMap", wsUserMapSchema, "WsUserMaps");

export default WsUserMap;
