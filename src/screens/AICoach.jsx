import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import CowrieLogo from "../components/CowrieLogo.jsx";
import HealthScoreRing from "../components/HealthScoreRing.jsx";
import VoiceCommandButton from "../components/VoiceCommandButton.jsx";
import { chatWithAde } from "../services/geminiService.js";
import { buildAiUserContext } from "../utils/aiUserContext.js";
import { calculateHealthScore, getHealthScoreTier } from "../utils/healthScore.js";
import { isBudgetActive } from "../utils/budgetEngine.js";
import { parseVoiceCommand } from "../utils/voiceIntent.js";
import { extractAiName } from "../utils/aiNaming.js";
import { canSendAiMessage, recordAiMessage, DAILY_MESSAGE_LIMIT } from "../utils/aiRateLimit.js";
import { formatCurrency, isThisWeek } from "../utils/format.js";

const QUICK_SUGGESTIONS = [
  "Analyse my spending",
  "Help me save more",
  "Should I invest?",
  "Create a budget for me",
  "Am I spending too much?",
];

const FREQUENCIES = [
  {
    key: "Monthly salary",
    question: "What is your monthly income?",
    placeholder: "e.g. 150000",
    helper: null,
  },
  {
    key: "Weekly",
    question: "What is your weekly income?",
    placeholder: "e.g. 35000",
    helper: "We'll convert this to a monthly figure to help you budget.",
  },
  {
    key: "Irregular business income",
    question: "Income varies month to month — what's a safe monthly figure to plan around?",
    placeholder: "e.g. 100000",
    helper: "Use your average month, or your lowest month if you'd rather budget conservatively.",
  },
];

export default function AICoach() {
  const { currentUser, transactions, savingsGoals, investments, allUsers, setMonthlyIncome, setAiName } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  const aiName = currentUser?.aiName || "AI Coach";
  const needsName = Boolean(currentUser) && !currentUser.aiName;
  const checkInPrompt = location.state?.checkInPrompt;

  useEffect(() => {
    if (!currentUser || messages.length > 0) return;
    const firstName = currentUser.fullName.split(" ")[0];
    let greeting;
    if (checkInPrompt) {
      greeting = checkInPrompt;
    } else if (needsName) {
      greeting = `Hello ${firstName}! I'm your CowriPay AI Money Coach. I can see your account activity and I'm here to help you make smarter financial decisions. Before we dive in — what would you like to call me?`;
    } else {
      greeting = `Hello ${firstName}! I'm ${aiName}, your CowriPay AI Money Coach. I can see your account activity and I'm here to help you make smarter financial decisions. What would you like to know?`;
    }
    setMessages([{ role: "assistant", content: greeting, synthetic: true }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!currentUser) return null;

  if (!currentUser.monthlyIncome) {
    return (
      <IncomeSetup
        aiName={aiName}
        onSubmit={(amount, frequency) => {
          setMonthlyIncome(currentUser.id, amount, frequency);
          showToast(`Got it — ${aiName} will use this to help you budget.`);
        }}
      />
    );
  }

  const health = calculateHealthScore(currentUser, transactions, savingsGoals, investments);
  const tier = getHealthScoreTier(health.total);
  const showChips = messages.filter((m) => !m.synthetic).length === 0;

  const respondSynthetically = (content) => {
    setMessages((prev) => [...prev, { role: "assistant", content }]);
  };

  const handleSend = async (text, { allowNaming = false } = {}) => {
    const content = text.trim();
    if (!content || isTyping) return;

    if (allowNaming && needsName && !checkInPrompt && messages.every((m) => m.role !== "user")) {
      const name = extractAiName(content);
      if (name) {
        setAiName(currentUser.id, name);
        setMessages((prev) => [
          ...prev,
          { role: "user", content },
          {
            role: "assistant",
            content: `Got it — I'll go by ${name} from now on! What would you like to know?`,
            synthetic: true,
          },
        ]);
        setInput("");
        return;
      }
    }

    if (!canSendAiMessage(currentUser.id)) {
      setMessages((prev) => [
        ...prev,
        { role: "user", content },
        {
          role: "assistant",
          content: `You've reached today's limit of ${DAILY_MESSAGE_LIMIT} AI Coach messages. This keeps the demo running smoothly for everyone — please try again tomorrow.`,
          synthetic: true,
        },
      ]);
      setInput("");
      return;
    }

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setIsTyping(true);
    recordAiMessage(currentUser.id);

    try {
      const userContext = buildAiUserContext(currentUser, transactions, savingsGoals, investments);
      const historyForApi = nextMessages.filter((m) => !m.synthetic).map(({ role, content: c }) => ({ role, content: c }));
      const reply = await chatWithAde(historyForApi, userContext);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (error) {
      console.error("AI Coach chat failed:", error);
      const isOverloaded = error?.status === 503 || error?.status === 429;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: isOverloaded
            ? "I'm getting a lot of requests right now — give me a moment and try again."
            : "I'm having trouble connecting right now. Please try again.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleVoiceResult = (transcript) => {
    const intent = parseVoiceCommand(transcript, { allUsers, currentUserId: currentUser.id });
    setMessages((prev) => [...prev, { role: "user", content: transcript }]);

    if (intent.type === "check_balance") {
      respondSynthetically(`Your current CowriPay balance is ${formatCurrency(currentUser.balance)}.`);
      return;
    }

    if (intent.type === "weekly_spend") {
      const weekSpend = transactions
        .filter((t) => t.userId === currentUser.id && t.type === "debit" && isThisWeek(t.date))
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      respondSynthetically(`You've spent ${formatCurrency(weekSpend)} this week so far.`);
      return;
    }

    if (intent.type === "lock_spending") {
      respondSynthetically(`Let's set that up — taking you to your Spending Lock settings now.`);
      setTimeout(() => navigate("/settings/spending-lock"), 700);
      return;
    }

    if (intent.type === "send_money") {
      if (intent.recipient) {
        respondSynthetically(
          `Taking you to send ${formatCurrency(intent.amount)} to ${intent.recipient.fullName}.`
        );
        setTimeout(
          () =>
            navigate("/send-money", {
              state: { prefillAccountNumber: intent.recipient.accountNumber, prefillAmount: intent.amount },
            }),
          700
        );
      } else {
        respondSynthetically(
          `I heard "send ${formatCurrency(intent.amount || 0)} to ${intent.name}" but couldn't find that person on CowriPay. Let's open Send Money so you can enter their account number.`
        );
        setTimeout(() => navigate("/send-money", { state: { prefillAmount: intent.amount } }), 700);
      }
      return;
    }

    handleSend(transcript);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      <div className="px-5 pt-5 pb-4 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-full icon-circle-glass flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3L13.6 8.4L19 10L13.6 11.6L12 17L10.4 11.6L5 10L10.4 8.4L12 3Z"
              stroke="#C9922B"
              strokeWidth="1.4"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold">{aiName} — AI Money Coach</p>
          <p className="text-subtext-dark text-xs">Powered by CowriPay Intelligence</p>
        </div>
        <button
          onClick={() => navigate("/profile")}
          className="flex flex-col items-center gap-0.5"
          aria-label={`Financial health score ${health.total}, ${tier.label}`}
        >
          <HealthScoreRing score={health.total} size={40} />
        </button>
      </div>

      {!isBudgetActive(currentUser) && (
        <button
          onClick={() => navigate("/budget-setup")}
          className="mx-4 mb-2 flex items-center justify-between px-4 py-2.5 rounded-xl bg-gold/10 border border-gold/30 shrink-0"
        >
          <span className="text-xs font-medium text-white">🏠 Set up your budget with {aiName}</span>
          <span className="text-gold text-xs font-semibold">Start →</span>
        </button>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 min-h-0">
        {messages.map((msg, i) =>
          msg.role === "user" ? (
            <div
              key={i}
              className="self-end max-w-[80%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm font-medium"
              style={{ background: "linear-gradient(135deg, #C9922B, #E8B84B)", color: "#0D2B55" }}
            >
              {msg.content}
            </div>
          ) : (
            <div key={i} className="self-start max-w-[85%] flex items-start gap-2">
              <div className="shrink-0 mt-0.5">
                <CowrieLogo size={22} />
              </div>
              <div className="glass-card-light rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm text-ink">
                {msg.content}
              </div>
            </div>
          )
        )}

        {isTyping && (
          <div className="self-start flex items-center gap-2">
            <div className="shrink-0">
              <CowrieLogo size={22} />
            </div>
            <div className="glass-card-light rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-navy/40 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-navy/40 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-navy/40 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {showChips && (
        <div className="flex flex-wrap gap-2 px-4 pb-2 shrink-0">
          {QUICK_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSend(suggestion)}
              className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-medium"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 px-4 py-3 border-t border-white/10 shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend(input, { allowNaming: true });
          }}
          placeholder="Ask your money coach..."
          className="flex-1 input-glass rounded-full text-sm py-2.5"
        />
        <button
          onClick={() => handleSend(input, { allowNaming: true })}
          disabled={!input.trim() || isTyping}
          aria-label="Send"
          className="w-10 h-10 rounded-full bg-emerald text-white flex items-center justify-center disabled:opacity-40 shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M4 12L20 4L14 20L11 13L4 12Z" stroke="white" strokeWidth="1.7" strokeLinejoin="round" fill="none" />
          </svg>
        </button>
      </div>

      <VoiceCommandButton
        onResult={handleVoiceResult}
        onUnsupported={() => showToast("Voice commands aren't supported in this browser.", "error")}
      />
    </div>
  );
}

function IncomeSetup({ aiName, onSubmit }) {
  const [amount, setAmount] = useState("");
  const [frequencyKey, setFrequencyKey] = useState(FREQUENCIES[0].key);
  const [error, setError] = useState("");

  const selected = FREQUENCIES.find((f) => f.key === frequencyKey);

  const handleSubmit = () => {
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) {
      setError("Enter a valid amount");
      return;
    }
    // Budget math elsewhere assumes a monthly figure — convert weekly income before storing it.
    const monthlyEquivalent = frequencyKey === "Weekly" ? Math.round((numeric * 52) / 12) : numeric;
    onSubmit(monthlyEquivalent, frequencyKey);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-5 text-center animate-screen-in">
      <CowrieLogo size={56} />
      <h1 className="text-white text-xl font-bold leading-snug">
        {aiName} needs to know your income to help you budget
      </h1>

      <div className="w-full flex flex-col gap-2">
        {FREQUENCIES.map((freq) => (
          <button
            key={freq.key}
            onClick={() => setFrequencyKey(freq.key)}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold border ${
              frequencyKey === freq.key ? "bg-gold/15 border-gold text-white" : "bg-white/5 border-white/15 text-body-dark"
            }`}
          >
            {freq.key}
          </button>
        ))}
      </div>

      <div className="w-full flex flex-col gap-1.5 text-left">
        <span className="text-sm font-medium text-subtext-dark">{selected.question} ₦</span>
        <input
          inputMode="numeric"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value.replace(/\D/g, ""));
            setError("");
          }}
          placeholder={selected.placeholder}
          className="input-glass text-lg font-semibold w-full"
        />
        {selected.helper && <p className="text-xs text-white/40">{selected.helper}</p>}
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>

      <button onClick={handleSubmit} className="w-full btn-primary">
        Set my income
      </button>
    </div>
  );
}
