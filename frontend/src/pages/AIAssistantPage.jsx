import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Bot,
  Send,
  Trash2,
  Sparkles,
  CloudSun,
  Footprints,
  Activity,
  Bike,
  GitCompare,
  Car,
  ShieldCheck,
  AlertTriangle,
  LoaderCircle,
  Cpu,
  Server,
  Wrench
} from "lucide-react";

import ChatMessage from "../components/assistant/ChatMessage";

import {
  getAgentInfo,
  sendAgentMessage
} from "../services/agentService";

import { getErrorMessage } from "../services/api";

const SUGGESTED_PROMPTS = [
  {
    title: "Environmental Conditions",
    description: "Explore current weather and air quality.",
    prompt: "What are the current environmental conditions in Vadodara?",
    icon: CloudSun
  },
  {
    title: "Walking Planner",
    description: "Find favourable upcoming walking hours.",
    prompt: "What is the best upcoming time for walking in Vadodara?",
    icon: Footprints
  },
  {
    title: "Running Planner",
    description: "Check conditions for outdoor exercise.",
    prompt: "What is the best upcoming time for running in Vadodara?",
    icon: Activity
  },
  {
    title: "Cycling Forecast",
    description: "Explore upcoming cycling suitability.",
    prompt: "Find suitable cycling hours in Ahmedabad for the next 24 hours.",
    icon: Bike
  },
  {
    title: "Compare Cities",
    description: "Compare environmental suitability.",
    prompt: "Compare Vadodara and Delhi for running in the next 24 hours.",
    icon: GitCompare
  },
  {
    title: "Travel Planning",
    description: "Explore environmental travel conditions.",
    prompt: "What are the most suitable upcoming hours for travel in Delhi?",
    icon: Car
  }
];

const MAX_MESSAGE_LENGTH = 500;

function currentTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function createMessage(role, content, extra = {}) {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    time: currentTime(),
    ...extra
  };
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [agentInfo, setAgentInfo] = useState(null);
  const [infoStatus, setInfoStatus] = useState("loading");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => {
    let active = true;

    getAgentInfo()
      .then((data) => {
        if (active) {
          setAgentInfo(data);
          setInfoStatus("available");
        }
      })
      .catch(() => {
        if (active) {
          setInfoStatus("unavailable");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages, loading]);

  async function handleSend(value = input, retryId = null) {
    const question = value.trim();

    if (
      !question ||
      question.length > MAX_MESSAGE_LENGTH ||
      busyRef.current
    ) {
      return;
    }

    busyRef.current = true;
    setLoading(true);
    setInput("");

    if (retryId) {
      setMessages((previous) =>
        previous.filter((item) => item.id !== retryId)
      );
    } else {
      setMessages((previous) => [
        ...previous,
        createMessage("user", question)
      ]);
    }

    try {
      const result = await sendAgentMessage(question);

      if (
        typeof result?.answer !== "string" ||
        !result.answer.trim()
      ) {
        throw new Error("The agent returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        createMessage("assistant", result.answer, {
          model: result.model,
          framework: result.framework
        })
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        createMessage("error", getErrorMessage(error), {
          question
        })
      ]);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  function clearChat() {
    if (busyRef.current) return;

    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  function retryMessage(message) {
    if (message.question) {
      handleSend(message.question, message.id);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend();
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="space-y-6 pb-6 text-slate-100">

      {/* Page Header */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">
            AI Assistant
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Ask natural language questions about environmental
            conditions and winter activity planning.
          </p>
        </div>

        <button
          type="button"
          onClick={clearChat}
          disabled={loading || messages.length === 0}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm text-slate-300 transition hover:border-red-500/40 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={16} />
          Clear Chat
        </button>
      </div>

      {/* Agent Information */}

      <section className="rounded-2xl border border-slate-700/60 bg-[#101c2c] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10">
              <Bot size={30} className="text-cyan-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                WinterShield AI Assistant
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Tool-grounded environmental intelligence
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
              infoStatus === "available"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : infoStatus === "loading"
                ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                : "border-red-500/20 bg-red-500/10 text-red-400"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />

            {infoStatus === "available"
              ? "Agent API Available"
              : infoStatus === "loading"
              ? "Checking API"
              : "Agent API Unavailable"}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              icon: Wrench,
              label: "Agent Framework",
              value:
                agentInfo?.framework ||
                "AWS Strands Agents SDK"
            },
            {
              icon: Cpu,
              label: "Language Model",
              value: "Qwen3 1.7B"
            },
            {
              icon: Server,
              label: "Model Runtime",
              value: agentInfo?.model_provider || "Ollama"
            },
            {
              icon: ShieldCheck,
              label: "Execution",
              value: agentInfo?.execution || "Local"
            }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-3"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <item.icon size={15} className="text-cyan-400" />
                {item.label}
              </div>

              <p className="mt-2 text-sm font-semibold">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Chat Interface */}

      <section className="overflow-hidden rounded-2xl border border-slate-700/60 bg-[#101c2c]">

        <div className="flex items-center gap-2 border-b border-slate-700/50 px-5 py-4">
          <Sparkles size={18} className="text-cyan-400" />

          <h2 className="font-semibold">
            Environmental AI Chat
          </h2>
        </div>

        <div
          className="min-h-[420px] max-h-[650px] space-y-6 overflow-y-auto p-4 md:p-6"
          aria-live="polite"
        >

          {/* Welcome Screen */}

          {messages.length === 0 && (
            <div className="space-y-7">

              <div className="mx-auto max-w-xl py-5 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-500/20 bg-cyan-500/10">
                  <Bot size={42} className="text-cyan-400" />
                </div>

                <h2 className="text-xl font-bold md:text-2xl">
                  How can I help you today?
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Explore environmental conditions, find suitable
                  activity windows and compare Indian cities using
                  AWS Strands powered AI.
                </p>
              </div>

              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                  Suggested Questions
                </p>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">

                  {SUGGESTED_PROMPTS.map((item) => (
                    <button
                      type="button"
                      key={item.title}
                      disabled={loading}
                      onClick={() => handleSend(item.prompt)}
                      className="group rounded-xl border border-slate-700/60 bg-slate-900/40 p-4 text-left transition hover:border-cyan-500/50 hover:bg-cyan-500/5 disabled:opacity-50"
                    >
                      <item.icon
                        size={22}
                        className="mb-3 text-cyan-400"
                      />

                      <h3 className="text-sm font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-slate-400">
                        {item.description}
                      </p>

                      <p className="mt-3 text-xs text-cyan-400">
                        Ask assistant →
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Chat Messages */}

          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              onRetry={retryMessage}
              disabled={loading}
            />
          ))}

          {/* Loading Indicator */}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Bot size={22} />
              </div>

              <div className="rounded-2xl border border-slate-700/60 bg-slate-800/50 p-4">

                <div className="flex items-center gap-3">
                  <LoaderCircle
                    size={19}
                    className="animate-spin text-cyan-400"
                  />

                  <span className="text-sm font-medium text-cyan-400">
                    Processing your question...
                  </span>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-400">
                  The local AI agent is processing your request
                  and may retrieve environmental data.
                  This can take a few minutes.
                </p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Chat Input */}

        <div className="border-t border-slate-700/50 bg-slate-900/30 p-4">

          <form onSubmit={handleSubmit}>

            <div className="flex items-end gap-3 rounded-xl border border-slate-700 bg-slate-900/70 p-3 focus-within:border-cyan-500/50">

              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                onKeyDown={handleKeyDown}
                maxLength={MAX_MESSAGE_LENGTH}
                rows={2}
                disabled={loading}
                aria-label="Ask WinterShield AI"
                placeholder="Ask about weather, air quality, activity planning or city comparisons..."
                className="min-w-0 flex-1 resize-none bg-transparent text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-500 disabled:opacity-60"
              />

              <button
                type="submit"
                aria-label="Send message"
                disabled={loading || !input.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
              <span>
                Enter to send · Shift + Enter for new line
              </span>

              <span>
                {input.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            Each question is processed independently. Include
            the city and activity in your question when relevant.
          </p>
        </div>
      </section>

      {/* Responsible AI Disclaimer */}

      <section className="flex items-start gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">

        <AlertTriangle
          size={19}
          className="mt-0.5 shrink-0 text-yellow-400"
        />

        <div>
          <h3 className="text-sm font-medium text-yellow-400">
            Responsible AI Notice
          </h3>

          <p className="mt-2 text-xs leading-6 text-slate-400">
            AI-generated explanations may contain mistakes.
            Recommendations are based on environmental forecasts
            and heuristic analytical scores, not measured safety
            probabilities. Always verify important information
            and follow official weather, health and emergency
            advisories.
          </p>
        </div>
      </section>

    </div>
  );
}