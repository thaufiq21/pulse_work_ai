import { Router } from "express";
import Workspace from "../models/Workspace.js";
import WsUserMap from "../models/wsUserMap.js";

const router = Router();

router.post("/add", async (req, res) => {
  const requestedName = req.body?.name ?? req.body?.content?.name ?? req.body?.content;
  const name = typeof requestedName === "string" ? requestedName.trim() : "";

  if (!name) {
    return res.status(400).json({ message: "Workspace name is required." });
  }

  // Never trust a userId sent in the request body. requireAuth sets this from JWT.
  const userId = req.user?.userId;
  if (!userId) {
    return res.status(401).json({ message: "Login required." });
  }
  let workspace;
  let mapping;

  try {
    workspace = await Workspace.create({
      name,
      ownerId: userId,
      members: [{ userId, role: "owner" }],
    });

    mapping = await WsUserMap.create({ userId, workspaceId: workspace._id });

    const workspaceHandler = req.app.get("workspaceHandler");
    if (workspaceHandler?.joinRoom) {
      await workspaceHandler.joinRoom(userId, workspace._id).catch((error) => {
        console.error("Workspace socket join failed:", error.message);
      });
    }

    return res.status(201).json({
      message: "Workspace created.",
      workspace,
    });
  } catch (error) {
    if (mapping) {
      await WsUserMap.deleteOne({ _id: mapping._id }).catch(() => {});
    }
    if (workspace) {
      await Workspace.deleteOne({ _id: workspace._id }).catch(() => {});
    }

    console.error("Workspace creation failed:", error.message);
    return res.status(500).json({ message: "Unable to create workspace." });
  }
});

export default router;
