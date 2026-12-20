import { useState } from "react";
import {
  Bot,
  User,
  Copy,
  Check,
  AlertTriangle,
  RotateCcw
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatMessage({
  message,
  onRetry,
  disabled
}) {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";
  const isError = message.role === "error";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`flex items-start gap-3 ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          isUser
            ? "bg-sky-600/20 text-sky-400"
            : isError
            ? "bg-red-500/10 text-red-400"
            : "bg-cyan-500/10 text-cyan-400"
        }`}
      >
        {isUser ? (
          <User size={20} />
        ) : isError ? (
          <AlertTriangle size={20} />
        ) : (
          <Bot size={22} />
        )}
      </div>

      <div
        className={`min-w-0 max-w-[90%] ${
          isUser ? "text-right" : ""
        }`}
      >
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
          <span>
            {isUser
              ? "You"
              : isError
              ? "Request Error"
              : "WinterShield AI"}
          </span>

          {message.time && (
            <span className="text-slate-500">
              {message.time}
            </span>
          )}
        </div>

        <div
          className={`rounded-2xl border px-4 py-3 text-sm leading-7 ${
            isUser
              ? "border-sky-500/20 bg-sky-600/10 text-slate-100"
              : isError
              ? "border-red-500/20 bg-red-500/5 text-red-300"
              : "border-slate-700/60 bg-slate-800/50 text-slate-200"
          }`}
        >
          {isUser || isError ? (
            <p className="whitespace-pre-wrap break-words">
              {message.content}
            </p>
          ) : (
            <div className="break-words text-left">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => (
                    <h1 className="mb-3 mt-4 text-xl font-bold text-cyan-400">
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="mb-2 mt-4 text-lg font-semibold text-cyan-400">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="mb-2 mt-3 font-semibold text-cyan-300">
                      {children}
                    </h3>
                  ),
                  p: ({ children }) => (
                    <p className="mb-3 last:mb-0">
                      {children}
                    </p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-slate-100">
                      {children}
                    </strong>
                  ),
                  ul: ({ children }) => (
                    <ul className="mb-3 list-disc space-y-1 pl-5">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="mb-3 list-decimal space-y-1 pl-5">
                      {children}
                    </ol>
                  ),
                  code: ({ children }) => (
                    <code className="rounded bg-slate-950 px-1.5 py-0.5 text-cyan-300">
                      {children}
                    </code>
                  ),
                  pre: ({ children }) => (
                    <pre className="my-3 overflow-x-auto rounded-lg bg-slate-950 p-3">
                      {children}
                    </pre>
                  ),
                  table: ({ children }) => (
                    <div className="my-3 overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-slate-700 bg-slate-900 p-2 text-left">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-slate-700 p-2">
                      {children}
                    </td>
                  ),
                  a: ({ children }) => (
                    <span className="text-cyan-300">
                      {children}
                    </span>
                  ),
                  img: () => null
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && !isError && (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyMessage}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-cyan-400"
            >
              {copied ? (
                <Check size={14} />
              ) : (
                <Copy size={14} />
              )}

              {copied ? "Copied" : "Copy response"}
            </button>

            {message.model && (
              <span className="text-xs text-slate-500">
                {message.model} · AWS Strands
              </span>
            )}
          </div>
        )}

        {isError && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRetry(message)}
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Retry request
          </button>
        )}
      </div>
    </div>
  );
}