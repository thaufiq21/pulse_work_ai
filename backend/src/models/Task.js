import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, required: true },
    format: { type: String },
    bytes: { type: Number },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  owner: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ["To do", "In progress", "Done"],
    default: "To do",
  },
  taskVisibility: {
    type: String,
    default: "private",
  },
  description: {
    type: String,
    required: false,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workspace",
    required: false,
  },
  attachments: {
    type: [attachmentSchema],
    default: [],
  },
});

const Task = mongoose.model("Task", taskSchema, "tasks"); // modelname, schema, db collection name

export default Task;
