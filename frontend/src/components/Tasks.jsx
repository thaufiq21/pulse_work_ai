import { useEffect, useRef, useState } from "react";
import api from "../api";
import socket from "../socket";
import { Link, useSearchParams } from "react-router";
import TaskForm from "./TaskForm";

const API_URL = "http://localhost:3000/api/tasks";
const statusFilters = ["All", "To do", "In progress", "Done"];

const Tasks = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const [workspaceId, setWorkspaceId] = useState(() =>
    searchParams.get("workspaceId") ??
    localStorage.getItem("pulseworksWorkspaceId") ?? ""
  );
  const [workspaceName, setWorkspaceName] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [tasks, setTasks] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [socketStatus, setSocketStatus] = useState("Disconnected");
  const activeWorkspaceId = useRef("");

  useEffect(() => {
    api
      .get(API_URL)
      .then(({ data }) => setTasks(data))
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message ??
            "Unable to load tasks. Check that the API server is running."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleConnect = () => {
      setSocketStatus("Connected");
      if (activeWorkspaceId.current) {
        socket.emit("workspace:join", { workspaceId: activeWorkspaceId.current });
      }
    };
    const handleDisconnect = () => setSocketStatus("Disconnected");
    const handleConnectError = (socketError) => {
      setSocketStatus("Connection failed");
      setError(socketError.message || "Unable to connect to live updates.");
    };
    const handleWorkspaceJoined = () => setSocketStatus("Connected to workspace");
    const handleNewTask = (task) => {
      if (!task?._id) return;
      setTasks((items) =>
        items.some((item) => item._id === task._id) ? items : [task, ...items]
      );
    };
    const handleWorkspaceError = ({ message } = {}) => {
      setSocketStatus("Workspace join failed");
      setError(message || "Unable to join this workspace.");
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("workspace:joined", handleWorkspaceJoined);
    socket.on("new_task", handleNewTask);
    socket.on("workspace:error", handleWorkspaceError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("workspace:joined", handleWorkspaceJoined);
      socket.off("new_task", handleNewTask);
      socket.off("workspace:error", handleWorkspaceError);
      socket.disconnect();
    };
  }, []);

  const connectToWorkspace = (id = workspaceId) => {
    const normalizedId = id.trim();
    const token = localStorage.getItem("pulseworksToken");

    if (!token) {
      setError("Log in again to connect to workspace updates.");
      return;
    }
    if (!normalizedId) {
      setError("Enter or create a workspace first.");
      return;
    }

    setError("");
    setWorkspaceId(normalizedId);
    localStorage.setItem("pulseworksWorkspaceId", normalizedId);
    activeWorkspaceId.current = normalizedId;
    socket.auth = { token };

    if (socket.connected) {
      socket.emit("workspace:join", { workspaceId: normalizedId });
      setSocketStatus("Joining workspace...");
    } else {
      setSocketStatus("Connecting...");
      socket.connect();
    }
  };

  const handleCreateWorkspace = async (event) => {
    event.preventDefault();
    const name = workspaceName.trim();
    if (!name) return;

    setError("");
    try {
      const { data } = await api.post("/api/workspaces/add", { name });
      const createdWorkspaceId = data.workspace?._id;
      if (!createdWorkspaceId) {
        throw new Error("Workspace was created without an ID.");
      }
      setWorkspaceName("");
      connectToWorkspace(createdWorkspaceId);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          requestError.message ??
          "Unable to create workspace."
      );
    }
  };

  const closeForm = () => {
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const handleSave = async (formData) => {
    setError("");

    try {
      if (editingTask) {
        const { data } = await api.put(`${API_URL}/${editingTask._id}`, formData);

        setTasks((items) =>
          items.map((item) =>
            item._id === data.task._id ? data.task : item
          )
        );
      } else {
        const { data } = workspaceId
          ? await api.post(`${API_URL}/wsTask`, { ...formData, workspaceId })
          : await api.post(API_URL, formData);
        setTasks((items) => [...items, data]);
      }

      closeForm();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          requestError.response?.data?.error ??
          "Unable to save the task."
      );
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await api.delete(`${API_URL}/${task._id}`);
      setTasks((items) => items.filter((item) => item._id !== task._id));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Unable to delete the task."
      );
    }
  };

  const filteredTasks = tasks.filter(
    (task) =>
      (statusFilter === "All" || task.status === statusFilter) &&
      [task.title, task.description, task.owner, task.status].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      )
  );

  const statusClass = {
    "To do": "bg-[#5d6970]",
    "In progress": "bg-[#315477]",
    Done: "bg-[#2f865c]",
  };
  const isSocketLive =
    socketStatus === "Connected" || socketStatus === "Connected to workspace";

  return (
    <main className="mx-auto max-w-6xl px-8 py-8 max-sm:px-4">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-[#203b5e]">Tasks</h1>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              isSocketLive
                ? "bg-green-100 text-green-800"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {isSocketLive ? "Live" : "Offline"}
          </span>
        </div>
        {!isFormOpen && (
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
            className="rounded-lg bg-[#203b5e] px-8 py-4 text-sm font-bold text-white hover:bg-[#182f4d]"
          >
            + New Task
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-yellow-50 p-3 text-sm text-black">
          {error}
        </p>
      )}

      {!isFormOpen && (
        <section className="mb-7 rounded-xl border-2 border-[#aab5c5] bg-white p-5" aria-labelledby="workspace-live-title">
          <h2 id="workspace-live-title" className="mb-4 text-lg font-semibold text-[#203b5e]">
            Workspace live updates
          </h2>
          <div className="flex flex-wrap items-end gap-3">
            <form onSubmit={handleCreateWorkspace} className="flex flex-wrap items-end gap-2">
              <label className="flex flex-col gap-1 text-sm">
                Create workspace
                <input
                  value={workspaceName}
                  onChange={(event) => setWorkspaceName(event.target.value)}
                  placeholder="Workspace name"
                  className="h-12 w-[214px] rounded-lg border border-[#aab5c5] px-3 outline-none focus:border-[#315477]"
                />
              </label>
              <button type="submit" className="h-12 rounded-lg bg-[#203b5e] px-5 text-sm font-bold text-white hover:bg-[#182f4d]">
                Create
              </button>
            </form>
            <label className="flex flex-col gap-1 text-sm">
              Workspace ID
              <input
                value={workspaceId}
                onChange={(event) => setWorkspaceId(event.target.value)}
                placeholder="Paste workspace ID"
                className="h-12 w-[300px] max-w-full rounded-lg border border-[#aab5c5] px-3 outline-none focus:border-[#315477]"
              />
            </label>
            <button type="button" onClick={() => connectToWorkspace()} className="h-12 rounded-lg border border-[#aab5c5] px-5 text-sm font-semibold text-[#263b58] hover:bg-slate-50">
              Connect
            </button>
          </div>
          <p className="mt-4 text-sm text-[#7b8796]" role="status">Socket: {socketStatus}</p>
        </section>
      )}

      {isFormOpen && (
        <TaskForm
          key={editingTask?._id ?? "new"}
          task={editingTask}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}

      {!isFormOpen && (
        <>
          <div className="mb-8 flex flex-wrap gap-3" aria-label="Filter tasks by status">
            {statusFilters.map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`min-w-[122px] rounded-full border border-[#929db0] px-5 py-2 text-sm ${statusFilter === status ? "bg-[#dce5f0] text-[#243b59]" : "bg-[#f0f3f8] text-[#243b59]"}`}
              >
                {status}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-sm text-[#65758b]">Loading tasks...</p>
          ) : filteredTasks.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredTasks.map((task) => (
                <article
                  key={task._id}
                  className="flex min-h-[158px] flex-col rounded-[10px] border-2 border-[#929db0] bg-white p-4"
                >
                  <Link to={`/tasks/${task._id}`} className="group flex flex-1 flex-col">
                    <h2 className="mb-3 text-base font-semibold text-[#242424] group-hover:underline">
                      {task.title}
                    </h2>
                    <span
                      className={`mb-3 w-fit rounded-xl px-4 py-1.5 text-xs font-semibold text-white ${statusClass[task.status] ?? "bg-[#5d6970]"}`}
                    >
                      {task.status}
                    </span>
                    {task.description && (
                      <p className="mb-3 line-clamp-2 text-sm text-[#65758b]">
                        {task.description}
                      </p>
                    )}
                    <p className="mt-auto text-sm text-[#8290a5]">
                      Owner: {task.owner || "Unassigned"}
                    </p>
                  </Link>

                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTask(task);
                        setIsFormOpen(true);
                      }}
                      className="rounded-md border border-[#929db0] px-2.5 py-1 text-xs text-[#315477]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(task)}
                      className="rounded-md border border-red-200 px-2.5 py-1 text-xs text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            !error && (
              <p className="text-sm text-[#65758b]">
                {tasks.length ? "No tasks match these filters." : "No tasks yet."}
              </p>
            )
          )}
        </>
      )}
    </main>
  );
};

export default Tasks;
