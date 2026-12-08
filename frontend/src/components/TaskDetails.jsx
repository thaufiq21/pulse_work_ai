import { useEffect, useState } from "react";
import api from "../api";
import { Link, useParams } from "react-router";

const TaskDetails = () => {
  const { taskId } = useParams();
  const [request, setRequest] = useState({
    taskId: null,
    task: null,
    error: "",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [analysis, setAnalysis] = useState("");
  const [analysisError, setAnalysisError] = useState("");
  const [analysing, setAnalysing] = useState(false);

  useEffect(() => {
    let current = true;

    api
      .get(`http://localhost:3000/api/tasks/${taskId}`)
      .then(({ data }) => {
        if (current) {
          setRequest({ taskId, task: data, error: "" });
        }
      })
      .catch((requestError) => {
        if (current) {
          setRequest({
            taskId,
            task: null,
            error:
              requestError.response?.data?.message ??
              "Unable to load task details.",
          });
        }
      });

    return () => {
      current = false;
    };
  }, [taskId]);

  const isCurrent = request.taskId === taskId;
  const task = isCurrent ? request.task : null;
  const error = isCurrent ? request.error : "";

  const handleAnalysis = async () => {
    setAnalysing(true);
    setAnalysisError("");

    try {
      const { data } = await api.post(`/api/ai/analyse/${task._id}`);
      setAnalysis(data.analysis);
    } catch (requestError) {
      setAnalysisError(
        requestError.response?.data?.message ?? "Unable to analyse task."
      );
    } finally {
      setAnalysing(false);
    }
  };

  const handleFileSelection = (event) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length > 5) {
      setUploadError("You can select up to 5 files at a time.");
      setSelectedFiles([]);
      return;
    }

    const nonImageFile = files.find((file) => !file.type.startsWith("image/"));
    if (nonImageFile) {
      setUploadError("Only image files can be uploaded.");
      setSelectedFiles([]);
      return;
    }

    const oversizedFile = files.find((file) => file.size > 10 * 1024 * 1024);
    if (oversizedFile) {
      setUploadError(`${oversizedFile.name} is larger than 10 MB.`);
      setSelectedFiles([]);
      return;
    }

    setUploadError("");
    setSelectedFiles(files);
  };

  const handleAttachmentUpload = async () => {
    if (!selectedFiles.length) {
      setUploadError("Choose at least one file to upload.");
      return;
    }

    setUploading(true);
    setUploadError("");

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("attachment", file);
        const { data } = await api.post(
          `http://localhost:3000/api/tasks/${taskId}/attachments`,
          formData
        );
        setRequest((current) =>
          current.taskId === taskId
            ? {
                ...current,
                task: {
                  ...current.task,
                  attachments: [
                    ...(current.task.attachments ?? []),
                    data.attachment,
                  ],
                },
              }
            : current
        );
      }
      setSelectedFiles([]);
    } catch (requestError) {
      setUploadError(
        requestError.response?.data?.message ?? "Unable to upload attachment."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="mx-auto max-w-[868px] px-8 py-10 max-sm:px-4">
      <Link to="/tasks" className="text-sm font-medium text-[#263b58] hover:underline">
        Back to tasks
      </Link>

      {!isCurrent ? (
        <p className="mt-5 text-sm text-[#65758b]">Loading task...</p>
      ) : error ? (
        <p role="alert" className="mt-5 rounded-lg bg-yellow-50 p-4 text-sm text-black">
          {error}
        </p>
      ) : task ? (
        <article className="mt-12 rounded-[10px] border-2 border-[#929db0] bg-white p-8 max-sm:mt-8 max-sm:p-5">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#d7dce5] pb-6">
            <h1 className="text-2xl font-semibold text-[#263b58]">{task.title}</h1>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAnalysis}
                disabled={analysing}
                className="rounded-md bg-[#203b5e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#182f4d]"
              >
                {analysing ? "Analysing..." : "Analyse"}
              </button>
              <span className="rounded-xl bg-[#5d6970] px-4 py-1.5 text-xs font-semibold text-white">
                {task.status}
              </span>
            </div>
          </div>

          <dl className="grid gap-7">
            <div>
              <dt className="mb-2 text-sm font-semibold text-[#263b58]">Description</dt>
              <dd className="whitespace-pre-wrap text-sm leading-6 text-[#65758b]">
                {task.description || "No description provided."}
              </dd>
              {analysisError && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                  {analysisError}
                </p>
              )}
              {analysis && (
                <div className="mt-4 rounded-lg bg-[#edf1f7] p-4">
                  <p className="mb-2 text-sm font-semibold text-[#263b58]">Summary</p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#65758b]">
                    {analysis}
                  </p>
                </div>
              )}
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-[#263b58]">Owner</dt>
              <dd className="text-sm text-[#65758b]">
                {task.owner || "Unassigned"}
              </dd>
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-[#263b58]">Attachments</dt>
              <dd>
                {uploadError && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {uploadError}
                  </p>
                )}
                {task.attachments?.length ? (
                  <ul className="mt-4 grid gap-3">
                    {task.attachments.map((attachment) => (
                      <li
                        key={attachment._id ?? attachment.publicId}
                        className="w-full max-w-[390px] rounded-lg border border-[#d7dce5] bg-white p-3"
                      >
                        <a
                          href={attachment.url}
                          aria-label={`Open ${attachment.name}`}
                          className="block"
                        >
                          <img
                            src={attachment.url}
                            alt={attachment.name}
                            className="h-[168px] w-full rounded-md object-cover"
                          />
                        </a>
                        <a
                          href={attachment.url}
                          className="mt-3 block truncate text-sm text-[#5d7189] underline hover:text-[#203b5e]"
                        >
                          {attachment.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#65758b]">No attachments yet.</p>
                )}

                <div className="mt-7 border-t border-[#d7dce5] pt-6">
                  <p className="mb-2 text-sm font-semibold text-[#263b58]">Add documents</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center rounded-md bg-[#dce5f0] px-4 py-2 text-sm font-semibold text-[#263b58] hover:bg-[#cbd8e8] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
                      Choose Files
                      <input
                        type="file"
                        className="sr-only"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelection}
                        disabled={uploading}
                      />
                    </label>
                    <span className="text-sm text-[#65758b]">
                      {selectedFiles.length
                        ? `${selectedFiles.length} file${selectedFiles.length === 1 ? "" : "s"} selected`
                        : "No file chosen"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#8290a5]">
                    JPEG, PNG, GIF, WebP, or AVIF images. Up to 5 images, 10 MB each.
                  </p>
                  <button
                    type="button"
                    onClick={handleAttachmentUpload}
                    disabled={uploading}
                    className="mt-4 rounded-md bg-[#203b5e] px-5 py-3 text-sm font-semibold text-white hover:bg-[#182f4d] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? "Uploading attachments..." : "Upload attachments"}
                  </button>
                </div>
              </dd>
            </div>
          </dl>
        </article>
      ) : (
        <p className="mt-5 text-sm text-blue-900">Task not found.</p>
      )}
    </main>
  );
};

export default TaskDetails;
