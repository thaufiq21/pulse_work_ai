import { useState } from "react";
import api from "./api";

const SparkleIcon = ({ className = "h-5 w-5" }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
    <path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" fill="currentColor" />
    <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" fill="currentColor" />
  </svg>
);

const App = () => {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const customPrompt = prompt.trim();
    if (!customPrompt || isSending) return;

    setIsSending(true);
    setError("");
    setResponse("");

    try {
      const { data } = await api.post("/api/ai/prompt", { prompt: customPrompt });
      setResponse(data.response);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          "Unable to get a response. Please try again."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-8 py-12 max-md:px-6 max-sm:px-4 max-sm:py-8">
      <header className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
          <SparkleIcon className="h-4 w-4" /> Pulseworks AI
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 max-sm:text-3xl">
          Ask anything
        </h1>
        <p className="mt-2 max-w-xl text-base leading-7 text-slate-500">
          Turn a question or idea into a clear, useful answer.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.06)] max-sm:p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <label htmlFor="custom-prompt" className="text-sm font-semibold text-slate-800">
            Your prompt
          </label>
          <span className="text-xs text-slate-400">Be as specific as you like</span>
        </div>
        <textarea
          id="custom-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="What would you like help with?"
          rows={6}
          required
          className="min-h-40 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-4 text-[15px] leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
        />
        <div className="mt-4 flex items-center justify-between gap-4 max-sm:items-end">
          <p className="text-xs leading-5 text-slate-400">Your prompt is sent securely for a response.</p>
          <button
            type="submit"
            disabled={!prompt.trim() || isSending}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isSending ? "Thinking…" : "Ask Pulseworks"}
            {!isSending && <span aria-hidden="true">→</span>}
          </button>
        </div>
      </form>

      <section
        aria-labelledby="response-heading"
        aria-live="polite"
        className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4 max-sm:px-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <SparkleIcon className="h-4 w-4" />
          </span>
          <div>
            <h2 id="response-heading" className="text-sm font-semibold text-slate-900">Response</h2>
            <p className="mt-0.5 text-xs text-slate-400">Your AI generated answer</p>
          </div>
        </div>
        <div className="min-h-24 px-6 py-5 max-sm:px-4">
          {isSending ? (
            <p role="status" className="flex items-center gap-2 text-sm text-slate-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" /> Generating your response…
            </p>
          ) : error ? (
            <p role="alert" className="text-sm leading-6 text-red-700">{error}</p>
          ) : response ? (
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{response}</p>
          ) : (
            <p className="text-sm leading-6 text-slate-400">Your response will appear here after you ask a question.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default App;
