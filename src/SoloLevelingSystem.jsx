import { useState, useEffect, useCallback, useRef } from "react";

// Progression and display settings

function getRank(level) {
  if (level >= 200) return "S";
  if (level >= 100) return "A";
  if (level >= 50) return "B";
  if (level >= 25) return "C";
  if (level >= 10) return "D";
  return "E";
}
function getXPForLevel(level) {
  return Math.floor(100 * Math.pow(1.18, level - 1));
}

const RANKS = ["E", "D", "C", "B", "A", "S"];
const RANK_META = {
  E: {
    label: "Weakest Hunter",
    color: "#6b7280",
    glow: null,
    bg: "rgba(107,114,128,0.08)",
  },
  D: {
    label: "Rookie Hunter",
    color: "#60a5fa",
    glow: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
  },
  C: {
    label: "Seasoned Hunter",
    color: "#34d399",
    glow: "#10b981",
    bg: "rgba(16,185,129,0.08)",
  },
  B: {
    label: "Elite Hunter",
    color: "#c084fc",
    glow: "#a855f7",
    bg: "rgba(168,85,247,0.08)",
  },
  A: {
    label: "National-Level",
    color: "#fbbf24",
    glow: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
  },
  S: {
    label: "Shadow Monarch",
    color: "#a5b4fc",
    glow: "#818cf8",
    bg: "rgba(129,140,248,0.10)",
  },
};
const EXERCISE_META = {
  pushups: {
    label: "Push-Ups",
    icon: "💪",
    color: "#f87171",
    xp: 2,
    unit: "reps",
  },
  pullups: {
    label: "Pull-Ups",
    icon: "🔥",
    color: "#fb923c",
    xp: 5,
    unit: "reps",
  },
  squats: {
    label: "Squats",
    icon: "🦵",
    color: "#4ade80",
    xp: 2,
    unit: "reps",
  },
  steps: { label: "Steps", icon: "👟", color: "#38bdf8", xp: 0, unit: "steps" },
};

const createInitialData = () => ({
  playerName: "Hunter",
  level: 1,
  xp: 0,
  totalWorkouts: { pushups: 0, pullups: 0, squats: 0, steps: 0 },
  dailyGoals: { pushups: 30, pullups: 10, squats: 50, steps: 8000 },
  todayEntry: {
    date: new Date().toDateString(),
    pushups: 0,
    pullups: 0,
    squats: 0,
    steps: 0,
  },
  schedule: [],
  streakDays: 0,
  lastLogDate: "",
});

// Time helpers used by the daily routine

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function minsFromMidnight(hhmm) {
  if (!hhmm) return 9999;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function formatTime12(hhmm) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}
function getQuestStatus(quest, todayStr) {
  if (quest.lastCompletedDate === todayStr) return "done";
  if (!quest.time) return "pending";
  const now = minsFromMidnight(nowHHMM());
  const qmin = minsFromMidnight(quest.time);
  if (now >= qmin && now <= qmin + 2) return "now";
  if (qmin - now > 0 && qmin - now <= 20) return "soon";
  if (now > qmin + 2) return "overdue";
  return "pending";
}

function HunterFigure({ rank, pulse }) {
  const m = RANK_META[rank];
  const isShadow = rank === "S",
    isNational = rank === "A",
    isElite = rank === "B";
  const isHighRank = ["B", "A", "S"].includes(rank);
  const bodyFill = m.color;
  const outfitFill = isShadow
    ? "#1e1b4b"
    : isNational
      ? "#451a03"
      : isElite
        ? "#2e1065"
        : "#1e293b";
  const eyeFill = isShadow ? "#818cf8" : rank === "A" ? "#fbbf24" : "#0f172a";
  return (
    <svg
      viewBox="0 0 100 210"
      width="100"
      height="210"
      style={{
        filter: m.glow
          ? `drop-shadow(0 0 6px ${m.glow}99) drop-shadow(0 0 14px ${m.glow}44)`
          : "none",
        overflow: "visible",
        transition: "transform 0.3s ease",
        transform: pulse ? "scale(1.07)" : "scale(1)",
      }}
    >
      {isHighRank && (
        <ellipse cx="50" cy="200" rx="38" ry="9" fill={m.glow + "22"} />
      )}
      {isShadow &&
        [
          [14, 72, 3, 0.7],
          [85, 52, 2, 0.5],
          [9, 128, 2.5, 0.6],
          [89, 100, 3, 0.7],
          [72, 28, 2, 0.4],
          [22, 162, 2.5, 0.5],
        ].map(([x, y, r, o], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#818cf8" opacity={o} />
        ))}
      {isShadow && (
        <g>
          <path
            d="M70 42 L86 168 L80 170 L64 46 Z"
            fill="#1e1b4b"
            stroke="#818cf8"
            strokeWidth=".8"
            opacity=".9"
          />
          <line
            x1="77"
            y1="46"
            x2="83"
            y2="168"
            stroke="#a5b4fc"
            strokeWidth=".4"
            opacity=".6"
          />
        </g>
      )}
      {isNational && (
        <rect
          x="71"
          y="50"
          width="5"
          height="115"
          rx="2.5"
          fill="#fbbf24"
          opacity=".85"
        />
      )}
      <path
        d={
          isShadow
            ? "M33 24 Q50 8 67 24 Q64 12 50 7 Q36 12 33 24Z"
            : "M36 26 Q50 14 64 26 Q61 18 50 12 Q39 18 36 26Z"
        }
        fill={isShadow ? "#1e1b4b" : isNational ? "#78350f" : "#0f172a"}
      />
      <circle
        cx="50"
        cy="34"
        r="16"
        fill={bodyFill}
        stroke={m.glow ? m.glow + "55" : "none"}
        strokeWidth="2"
      />
      <ellipse cx="43.5" cy="32" rx="3" ry="3.2" fill={eyeFill} />
      <ellipse cx="56.5" cy="32" rx="3" ry="3.2" fill={eyeFill} />
      {isShadow && (
        <>
          <ellipse
            cx="43.5"
            cy="32"
            rx="1.6"
            ry="1.8"
            fill="#c7d2fe"
            opacity=".95"
          />
          <ellipse
            cx="56.5"
            cy="32"
            rx="1.6"
            ry="1.8"
            fill="#c7d2fe"
            opacity=".95"
          />
        </>
      )}
      {isNational && (
        <>
          <ellipse
            cx="43.5"
            cy="32"
            rx="1.4"
            ry="1.6"
            fill="#fde68a"
            opacity=".9"
          />
          <ellipse
            cx="56.5"
            cy="32"
            rx="1.4"
            ry="1.6"
            fill="#fde68a"
            opacity=".9"
          />
        </>
      )}
      <rect x="45" y="49" width="10" height="7" fill={bodyFill} />
      <path
        d="M31 56 Q34 53 50 53 Q66 53 69 56 L67 100 Q63 103 50 103 Q37 103 33 100 Z"
        fill={bodyFill}
      />
      {isHighRank && (
        <>
          <line
            x1="50"
            y1="55"
            x2="50"
            y2="102"
            stroke={isShadow ? "#818cf8" : isNational ? "#fbbf24" : "#c084fc"}
            strokeWidth="1.4"
            opacity=".55"
          />
          <line
            x1="39"
            y1="62"
            x2="61"
            y2="62"
            stroke={isShadow ? "#818cf8" : isNational ? "#fbbf24" : "#c084fc"}
            strokeWidth="1"
            opacity=".3"
          />
        </>
      )}
      <path
        d="M31 57 Q21 60 17 78 Q14 90 17 97 Q21 102 25 97 Q28 90 30 82 Q33 70 35 65 Z"
        fill={bodyFill}
      />
      <circle cx="19" cy="99" r="7" fill={bodyFill} />
      <path
        d="M69 57 Q79 60 83 78 Q86 90 83 97 Q79 102 75 97 Q72 90 70 82 Q67 70 65 65 Z"
        fill={bodyFill}
      />
      <circle cx="81" cy="99" r="7" fill={bodyFill} />
      <rect x="33" y="99" width="34" height="7" rx="2" fill={outfitFill} />
      <path
        d="M35 104 Q32 125 33 148 Q34 160 37 168 Q41 172 45 168 Q48 160 47 148 Q46 128 45 108 Z"
        fill={bodyFill}
      />
      <path
        d="M65 104 Q68 125 67 148 Q66 160 63 168 Q59 172 55 168 Q52 160 53 148 Q54 128 55 108 Z"
        fill={bodyFill}
      />
      <ellipse
        cx="38"
        cy="173"
        rx="11"
        ry="8"
        fill={isShadow ? "#1e1b4b" : outfitFill}
      />
      <ellipse
        cx="62"
        cy="173"
        rx="11"
        ry="8"
        fill={isShadow ? "#1e1b4b" : outfitFill}
      />
      {isShadow && (
        <ellipse
          cx="50"
          cy="112"
          rx="48"
          ry="90"
          fill="none"
          stroke="#818cf8"
          strokeWidth=".6"
          opacity=".15"
        />
      )}
    </svg>
  );
}

// Reused inline styles

const glassBox = (x = {}) => ({
  background: "rgba(15,23,42,0.85)",
  border: "1px solid rgba(59,130,246,0.18)",
  borderRadius: "12px",
  padding: "14px 16px",
  ...x,
});
const sysLabel = (color = "#3b82f6") => ({
  fontSize: "10px",
  color,
  letterSpacing: "3px",
  textTransform: "uppercase",
  marginBottom: "12px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
});
const inputBase = {
  width: "100%",
  boxSizing: "border-box",
  background: "rgba(15,23,42,0.9)",
  border: "1px solid rgba(59,130,246,0.25)",
  borderRadius: "8px",
  padding: "10px 14px",
  color: "#e2e8f0",
  fontFamily: "'Courier New',monospace",
  fontSize: "13px",
  outline: "none",
};
const primaryBtn = {
  width: "100%",
  padding: "13px",
  background:
    "linear-gradient(135deg,rgba(59,130,246,0.25),rgba(129,140,248,0.25))",
  border: "1px solid rgba(99,102,241,0.6)",
  borderRadius: "8px",
  color: "#a5b4fc",
  fontFamily: "'Courier New',monospace",
  fontWeight: "bold",
  fontSize: "12px",
  letterSpacing: "2px",
  cursor: "pointer",
  transition: "all 0.2s",
};

const STATUS_STYLE = {
  done: { label: "✓ DONE", bg: "rgba(59,130,246,0.12)", color: "#3b82f6" },
  now: { label: "● NOW", bg: "rgba(239,68,68,0.18)", color: "#f87171" },
  soon: { label: "⏰ SOON", bg: "rgba(251,191,36,0.18)", color: "#fbbf24" },
  overdue: { label: "! OVERDUE", bg: "rgba(239,68,68,0.10)", color: "#f87171" },
  pending: { label: "", bg: "transparent", color: "transparent" },
};

export default function SoloSystem() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("home");
  const [toast, setToast] = useState(null);
  const [levelUp, setLevelUp] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [clock, setClock] = useState(new Date());
  const [notifPerm, setNotifPerm] = useState("default");
  const [trainInput, setTrainInput] = useState({
    pushups: "",
    pullups: "",
    squats: "",
    steps: "",
  });
  const [goalEdit, setGoalEdit] = useState(false);
  const [goalInput, setGoalInput] = useState({});
  const [newQuest, setNewQuest] = useState({
    title: "",
    time: "",
    type: "quest",
  });
  const [nameEdit, setNameEdit] = useState(false);
  const [nameVal, setNameVal] = useState("");
  const notifiedRef = useRef(new Set());

  // Restore the last saved session and reset today's counters when needed.
  useEffect(() => {
    try {
      const raw = localStorage.getItem("slsystem_v3");
      if (raw) {
        const d = JSON.parse(raw);
        const today = new Date().toDateString();
        if (d.todayEntry?.date !== today)
          d.todayEntry = {
            date: today,
            pushups: 0,
            pullups: 0,
            squats: 0,
            steps: 0,
          };
        setData(d);
      } else {
        setData(createInitialData());
      }
    } catch {
      setData(createInitialData());
    }

    if ("Notification" in window) {
      setNotifPerm(Notification.permission);
    }
  }, []);

  // Keep progress local so the app works without an account.
  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem("slsystem_v3", JSON.stringify(data));
    } catch {}
  }, [data]);

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Check frequently enough to catch reminders even when a timer fires late.
  useEffect(() => {
    if (!data) return;
    const check = () => {
      const todayStr = new Date().toDateString();
      const currentHM = nowHHMM();
      data.schedule.forEach((q) => {
        if (!q.time) return;
        if (q.lastCompletedDate === todayStr) return;
        const key = `${q.id}-${todayStr}-${q.time}`;
        if (notifiedRef.current.has(key)) return;
        const diff = minsFromMidnight(q.time) - minsFromMidnight(currentHM);

        if (diff >= 0 && diff <= 1) {
          notifiedRef.current.add(key);
          fireNotification(
            `⚔️ Quest Time: ${q.title}`,
            `It's ${formatTime12(q.time)} — time to get it done!`,
          );
        }

        const warn = `${q.id}-warn-${todayStr}`;
        if (diff > 0 && diff <= 15 && !notifiedRef.current.has(warn)) {
          notifiedRef.current.add(warn);
          fireNotification(
            `⏰ Quest in 15 min: ${q.title}`,
            `Starting at ${formatTime12(q.time)}`,
          );
        }
      });
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [data]);

  const fireNotification = (title, body) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "" });
    }
  };

  const requestNotifPerm = async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted")
      showToast(
        "🔔 Notifications enabled! You'll be reminded for quests.",
        "success",
      );
    else
      showToast("Notifications blocked. Enable in browser settings.", "error");
  };

  const showToast = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const logWorkout = () => {
    const vals = {
      pushups: parseInt(trainInput.pushups) || 0,
      pullups: parseInt(trainInput.pullups) || 0,
      squats: parseInt(trainInput.squats) || 0,
      steps: parseInt(trainInput.steps) || 0,
    };
    if (!Object.values(vals).some((v) => v > 0)) {
      showToast("Enter at least one value!", "error");
      return;
    }
    setData((prev) => {
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86_400_000).toDateString();
      const newEntry = {
        date: today,
        pushups: prev.todayEntry.pushups + vals.pushups,
        pullups: prev.todayEntry.pullups + vals.pullups,
        squats: prev.todayEntry.squats + vals.squats,
        steps: prev.todayEntry.steps + vals.steps,
      };
      const newTotal = {
        pushups: prev.totalWorkouts.pushups + vals.pushups,
        pullups: prev.totalWorkouts.pullups + vals.pullups,
        squats: prev.totalWorkouts.squats + vals.squats,
        steps: prev.totalWorkouts.steps + vals.steps,
      };
      const xpGained =
        vals.pushups * 2 +
        vals.pullups * 5 +
        vals.squats * 2 +
        Math.floor(vals.steps / 100);
      let xp = prev.xp + xpGained,
        level = prev.level,
        didLvl = false;
      while (xp >= getXPForLevel(level)) {
        xp -= getXPForLevel(level);
        level++;
        didLvl = true;
      }
      const newStreak =
        prev.lastLogDate === yesterday
          ? prev.streakDays + 1
          : prev.lastLogDate === today
            ? prev.streakDays
            : 1;
      if (didLvl) {
        setTimeout(() => {
          setLevelUp(true);
          setPulse(true);
          setTimeout(() => {
            setLevelUp(false);
            setPulse(false);
          }, 2400);
          showToast(`⚡ LEVEL UP! Now Level ${level}!`, "levelup");
        }, 50);
      } else {
        showToast(`+${xpGained} XP — Keep grinding!`, "success");
        setPulse(true);
        setTimeout(() => setPulse(false), 700);
      }
      return {
        ...prev,
        level,
        xp,
        todayEntry: newEntry,
        totalWorkouts: newTotal,
        streakDays: newStreak,
        lastLogDate: today,
      };
    });
    setTrainInput({ pushups: "", pullups: "", squats: "", steps: "" });
  };

  const saveGoals = () => {
    setData((d) => ({ ...d, dailyGoals: { ...d.dailyGoals, ...goalInput } }));
    setGoalEdit(false);
    showToast("Goals updated!", "success");
  };

  const addQuest = () => {
    if (!newQuest.title.trim()) return;
    setData((d) => ({
      ...d,
      schedule: [
        ...d.schedule,
        {
          ...newQuest,
          id: Date.now(),
          lastCompletedDate: "",
          goalStreak: 0,
          lastGoalDate: "",
        },
      ],
    }));
    setNewQuest({ title: "", time: "", type: "quest" });
    showToast("Daily quest created!", "success");
  };

  const toggleQuest = (id) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86_400_000).toDateString();
    setData((d) => ({
      ...d,
      schedule: d.schedule.map((s) => {
        if (s.id !== id) return s;
        const completing = s.lastCompletedDate !== today;
        if (s.type === "goal") {
          // Goals keep their own daily streak.
          const newStreak = completing
            ? s.lastGoalDate === yesterday
              ? (s.goalStreak || 0) + 1
              : 1
            : (s.goalStreak || 0) - 1;
          return {
            ...s,
            lastCompletedDate: completing ? today : "",
            goalStreak: Math.max(0, newStreak),
            lastGoalDate: completing ? today : s.lastGoalDate,
          };
        }
        return { ...s, lastCompletedDate: completing ? today : "" };
      }),
    }));
  };

  const removeQuest = (id) =>
    setData((d) => ({ ...d, schedule: d.schedule.filter((s) => s.id !== id) }));

  if (!data)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#020817",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            color: "#3b82f6",
            fontFamily: "monospace",
            fontSize: "16px",
            letterSpacing: "4px",
          }}
        >
          SYSTEM BOOTING...
        </div>
      </div>
    );

  const todayStr = new Date().toDateString();
  const rank = getRank(data.level);
  const rankMeta = RANK_META[rank];
  const xpNeeded = getXPForLevel(data.level);
  const xpPct = Math.min((data.xp / xpNeeded) * 100, 100);
  const stats = {
    STR: Math.floor(data.totalWorkouts.pushups / 100) + 1,
    END: Math.floor(data.totalWorkouts.steps / 5000) + 1,
    AGI: Math.floor(data.totalWorkouts.squats / 100) + 1,
    PER: Math.floor(data.totalWorkouts.pullups / 50) + 1,
    INT: data.level,
  };
  const questsDone = data.schedule.filter(
    (s) => s.lastCompletedDate === todayStr,
  ).length;
  const questsTotal = data.schedule.length;
  const workoutsDone = Object.keys(EXERCISE_META).filter(
    (k) => data.todayEntry[k] >= data.dailyGoals[k],
  ).length;

  // Untimed items naturally fall to the end because their minute value is 9999.
  const sortedSchedule = [...data.schedule].sort(
    (a, b) => minsFromMidnight(a.time) - minsFromMidnight(b.time),
  );

  const hrs = clock.getHours(),
    mins = clock.getMinutes(),
    secs = clock.getSeconds();
  const ampm = hrs >= 12 ? "PM" : "AM";
  const h12 = hrs % 12 || 12;
  const hhmm = `${String(h12).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  const clockStr = `${hhmm}:${String(secs).padStart(2, "0")} ${ampm}`;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020817",
        color: "#e2e8f0",
        fontFamily: "'Courier New',monospace",
        padding: "0 0 80px",
        overflowX: "hidden",
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundImage:
            "linear-gradient(rgba(59,130,246,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.03) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {levelUp && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 998,
            pointerEvents: "none",
            background:
              "radial-gradient(circle at center,rgba(129,140,248,0.18) 0%,transparent 70%)",
            animation: "fadeInOut 2.4s ease forwards",
          }}
        />
      )}

      {toast && (
        <div
          style={{
            position: "fixed",
            top: 18,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 999,
            whiteSpace: "nowrap",
            background:
              toast.type === "levelup"
                ? "rgba(129,140,248,0.18)"
                : toast.type === "error"
                  ? "rgba(239,68,68,0.15)"
                  : "rgba(59,130,246,0.15)",
            border: `1px solid ${toast.type === "levelup" ? "#818cf8" : toast.type === "error" ? "#ef4444" : "#3b82f6"}`,
            borderRadius: "10px",
            padding: "10px 22px",
            color:
              toast.type === "levelup"
                ? "#a5b4fc"
                : toast.type === "error"
                  ? "#f87171"
                  : "#60a5fa",
            fontSize: "12px",
            fontWeight: "bold",
            letterSpacing: "1px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
            animation: "slideDown 0.3s ease",
          }}
        >
          {toast.type === "levelup"
            ? "⚡ "
            : toast.type === "error"
              ? "✕ "
              : "▶ "}
          {toast.msg}
        </div>
      )}

      <div
        style={{
          position: "relative",
          zIndex: 1,
          background:
            "linear-gradient(180deg,rgba(2,8,23,0.98) 0%,rgba(15,23,42,0.9) 100%)",
          borderBottom: "1px solid rgba(59,130,246,0.2)",
          padding: "12px 16px 12px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
          }}
        >
          <div
            style={{ fontSize: "9px", color: "#1d4ed8", letterSpacing: "4px" }}
          >
            ▶ SYSTEM ACTIVE ◀
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={requestNotifPerm}
              title={
                notifPerm === "granted"
                  ? "Notifications ON"
                  : "Enable notifications"
              }
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                color: notifPerm === "granted" ? "#fbbf24" : "#334155",
                padding: 0,
                lineHeight: 1,
              }}
            >
              {notifPerm === "granted" ? "🔔" : "🔕"}
            </button>

            <div
              style={{
                fontSize: "13px",
                fontWeight: "bold",
                letterSpacing: "2px",
                background: "linear-gradient(90deg,#60a5fa,#a5b4fc)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {clockStr}
            </div>
          </div>
        </div>

        <h1
          style={{
            margin: "0 0 10px",
            textAlign: "center",
            fontSize: "18px",
            letterSpacing: "4px",
            background: "linear-gradient(90deg,#60a5fa,#a5b4fc,#818cf8)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          SOLO LEVELING SYSTEM
        </h1>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{ flex: "0 0 auto" }}>
            {nameEdit ? (
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  value={nameVal}
                  onChange={(e) => setNameVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setData((d) => ({
                        ...d,
                        playerName: nameVal.trim() || d.playerName,
                      }));
                      setNameEdit(false);
                    }
                  }}
                  style={{
                    ...inputBase,
                    width: "100px",
                    padding: "4px 8px",
                    fontSize: "13px",
                  }}
                  autoFocus
                />
                <button
                  onClick={() => {
                    setData((d) => ({
                      ...d,
                      playerName: nameVal.trim() || d.playerName,
                    }));
                    setNameEdit(false);
                  }}
                  style={{
                    background: "none",
                    border: "1px solid #3b82f6",
                    borderRadius: "6px",
                    color: "#60a5fa",
                    cursor: "pointer",
                    padding: "4px 8px",
                    fontFamily: "monospace",
                  }}
                >
                  ✓
                </button>
              </div>
            ) : (
              <div
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
              >
                <span
                  style={{
                    fontSize: "15px",
                    fontWeight: "bold",
                    color: "#f1f5f9",
                  }}
                >
                  {data.playerName}
                </span>
                <button
                  onClick={() => {
                    setNameVal(data.playerName);
                    setNameEdit(true);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#334155",
                    cursor: "pointer",
                    fontSize: "12px",
                    padding: 0,
                  }}
                >
                  ✎
                </button>
              </div>
            )}
            <div
              style={{
                marginTop: "4px",
                display: "flex",
                gap: "6px",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  background: rankMeta.bg,
                  border: `1px solid ${rankMeta.color}`,
                  color: rankMeta.color,
                  padding: "1px 8px",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "bold",
                  letterSpacing: "1px",
                  boxShadow: rankMeta.glow
                    ? `0 0 10px ${rankMeta.glow}44`
                    : "none",
                }}
              >
                {rank}-Rank
              </span>
              <span style={{ color: "#60a5fa", fontSize: "13px" }}>
                Lv.{data.level}
              </span>
              {data.streakDays > 0 && (
                <span style={{ color: "#f97316", fontSize: "11px" }}>
                  🔥{data.streakDays}d
                </span>
              )}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "10px",
                color: "#475569",
                marginBottom: "5px",
              }}
            >
              <span>EXP</span>
              <span>
                {data.xp} / {xpNeeded}
              </span>
            </div>
            <div
              style={{
                height: "7px",
                background: "#0f172a",
                borderRadius: "4px",
                overflow: "hidden",
                border: "1px solid rgba(59,130,246,0.2)",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${xpPct}%`,
                  background: "linear-gradient(90deg,#2563eb,#818cf8)",
                  borderRadius: "4px",
                  boxShadow: "0 0 8px #3b82f688",
                  transition: "width 0.6s cubic-bezier(.4,0,.2,1)",
                }}
              />
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "#334155",
                marginTop: "3px",
                textAlign: "right",
              }}
            >
              Next: Lv.{data.level + 1}
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1, padding: "14px 14px 0" }}>
        {tab === "home" && (
          <div>
            <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
              <div
                style={{
                  ...glassBox({ padding: "14px 10px", minWidth: "130px" }),
                  border: `1px solid ${rankMeta.color}33`,
                  background: `linear-gradient(160deg,rgba(15,23,42,0.95),${rankMeta.bg})`,
                  boxShadow: rankMeta.glow
                    ? `0 0 24px ${rankMeta.glow}11`
                    : "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "9px",
                    color: "#334155",
                    letterSpacing: "3px",
                    marginBottom: "6px",
                  }}
                >
                  HUNTER
                </div>
                <HunterFigure rank={rank} pulse={pulse} />
                <div
                  style={{
                    marginTop: "8px",
                    fontSize: "10px",
                    color: rankMeta.color,
                    textAlign: "center",
                    textShadow: rankMeta.glow
                      ? `0 0 8px ${rankMeta.glow}`
                      : "none",
                    lineHeight: "1.4",
                  }}
                >
                  {rankMeta.label}
                </div>
                <div
                  style={{
                    fontSize: "9px",
                    color: "#334155",
                    marginTop: "3px",
                  }}
                >
                  {workoutsDone}/4 workouts · {questsDone}/{questsTotal} quests
                </div>
              </div>

              <div style={{ flex: 1, ...glassBox() }}>
                <div style={sysLabel()}>▶ DAILY WORKOUTS</div>
                {Object.entries(EXERCISE_META).map(([key, m]) => {
                  const cur = data.todayEntry[key],
                    goal = data.dailyGoals[key],
                    pct = Math.min((cur / goal) * 100, 100),
                    done = cur >= goal;
                  return (
                    <div key={key} style={{ marginBottom: "11px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "11px",
                          marginBottom: "4px",
                        }}
                      >
                        <span style={{ color: done ? m.color : "#64748b" }}>
                          {m.icon} {m.label} {done && "✓"}
                        </span>
                        <span
                          style={{
                            color: done ? m.color : "#475569",
                            fontSize: "10px",
                          }}
                        >
                          {cur.toLocaleString()}/{goal.toLocaleString()}
                        </span>
                      </div>
                      <div
                        style={{
                          height: "5px",
                          background: "#0f172a",
                          borderRadius: "3px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${pct}%`,
                            background: done
                              ? `linear-gradient(90deg,${m.color},${m.color}bb)`
                              : `${m.color}55`,
                            borderRadius: "3px",
                            boxShadow: done ? `0 0 6px ${m.color}88` : "none",
                            transition: "width 0.5s ease",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {sortedSchedule.length > 0 && (
              <div style={{ ...glassBox(), marginBottom: "12px" }}>
                <div style={{ ...sysLabel(), justifyContent: "space-between" }}>
                  <span>▶ TODAY'S QUEST TIMELINE</span>
                  <span style={{ color: "#334155" }}>
                    {questsDone}/{questsTotal}
                  </span>
                </div>
                {sortedSchedule.map((s) => {
                  const status = getQuestStatus(s, todayStr);
                  const ss = STATUS_STYLE[status];
                  const isGoal = s.type === "goal";
                  return (
                    <div
                      key={s.id}
                      onClick={() => toggleQuest(s.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "8px 10px",
                        marginBottom: "6px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        background:
                          status === "now"
                            ? "rgba(239,68,68,0.07)"
                            : status === "soon"
                              ? "rgba(251,191,36,0.06)"
                              : status === "done"
                                ? "rgba(59,130,246,0.05)"
                                : "rgba(15,23,42,0.5)",
                        border: `1px solid ${status === "now" ? "rgba(239,68,68,0.3)" : status === "soon" ? "rgba(251,191,36,0.2)" : status === "done" ? "rgba(59,130,246,0.1)" : "rgba(59,130,246,0.08)"}`,
                        transition: "all 0.2s",
                      }}
                    >
                      <div
                        style={{
                          width: "16px",
                          height: "16px",
                          borderRadius: "3px",
                          flexShrink: 0,
                          border: `1px solid ${status === "done" ? "#3b82f6" : "rgba(59,130,246,0.3)"}`,
                          background:
                            status === "done"
                              ? "rgba(59,130,246,0.2)"
                              : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#60a5fa",
                          fontSize: "10px",
                        }}
                      >
                        {status === "done" ? "✓" : ""}
                      </div>

                      {s.time ? (
                        <div
                          style={{
                            fontSize: "10px",
                            color:
                              status === "now"
                                ? "#f87171"
                                : status === "soon"
                                  ? "#fbbf24"
                                  : "#334155",
                            minWidth: "52px",
                            fontWeight: status === "now" ? "bold" : "normal",
                          }}
                        >
                          {formatTime12(s.time)}
                        </div>
                      ) : (
                        <div
                          style={{
                            minWidth: "52px",
                            fontSize: "9px",
                            color: "#1e3a5f",
                          }}
                        >
                          no time
                        </div>
                      )}

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: "12px",
                            color: status === "done" ? "#334155" : "#cbd5e1",
                            textDecoration:
                              status === "done" ? "line-through" : "none",
                          }}
                        >
                          {s.title}
                        </div>
                        {isGoal && (s.goalStreak || 0) > 0 && (
                          <div
                            style={{
                              fontSize: "9px",
                              color: "#f97316",
                              marginTop: "2px",
                            }}
                          >
                            🔥 {s.goalStreak}d streak
                          </div>
                        )}
                      </div>

                      {ss.label && (
                        <span
                          style={{
                            fontSize: "9px",
                            padding: "2px 7px",
                            borderRadius: "3px",
                            background: ss.bg,
                            color: ss.color,
                            letterSpacing: "1px",
                            fontWeight: "bold",
                            animation:
                              status === "now"
                                ? "nowPulse 1.5s ease infinite"
                                : "none",
                          }}
                        >
                          {ss.label}
                        </span>
                      )}

                      <span
                        style={{
                          fontSize: "9px",
                          padding: "2px 6px",
                          borderRadius: "3px",
                          letterSpacing: "1px",
                          background: isGoal
                            ? "rgba(168,85,247,0.12)"
                            : "rgba(59,130,246,0.12)",
                          color: isGoal ? "#a855f7" : "#3b82f6",
                        }}
                      >
                        {isGoal ? "GOAL" : "QUEST"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div
              style={{
                ...glassBox({ padding: "12px 14px" }),
                marginBottom: "12px",
              }}
            >
              <div style={sysLabel("#818cf8")}>▶ PLAYER STATS</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5,1fr)",
                  gap: "8px",
                }}
              >
                {[
                  { key: "STR", c: "#f87171" },
                  { key: "END", c: "#38bdf8" },
                  { key: "AGI", c: "#4ade80" },
                  { key: "PER", c: "#fb923c" },
                  { key: "INT", c: "#a5b4fc" },
                ].map(({ key, c }) => (
                  <div
                    key={key}
                    style={{
                      background: "rgba(15,23,42,0.8)",
                      border: `1px solid ${c}22`,
                      borderRadius: "8px",
                      padding: "8px 4px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "9px",
                        color: "#475569",
                        marginBottom: "3px",
                      }}
                    >
                      {key}
                    </div>
                    <div
                      style={{ fontSize: "15px", fontWeight: "bold", color: c }}
                    >
                      {stats[key]}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ ...glassBox({ padding: "12px 14px" }) }}>
              <div style={sysLabel("#f59e0b")}>▶ RANK PROGRESSION</div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "12px",
                    right: "12px",
                    height: "2px",
                    background: "rgba(59,130,246,0.15)",
                    borderRadius: "1px",
                  }}
                />
                {RANKS.map((r) => {
                  const ic = r === rank,
                    rm2 = RANK_META[r];
                  return (
                    <div
                      key={r}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                        zIndex: 1,
                      }}
                    >
                      <div
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "50%",
                          background: ic ? rm2.bg : "rgba(15,23,42,0.9)",
                          border: `1px solid ${ic ? rm2.color : "rgba(59,130,246,0.2)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "9px",
                          color: ic ? rm2.color : "#334155",
                          boxShadow:
                            ic && rm2.glow ? `0 0 12px ${rm2.glow}66` : "none",
                          fontWeight: "bold",
                        }}
                      >
                        {r}
                      </div>
                      <div
                        style={{
                          fontSize: "8px",
                          color: ic ? rm2.color : "#334155",
                        }}
                      >
                        {ic ? "NOW" : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  textAlign: "center",
                  marginTop: "6px",
                  fontSize: "10px",
                  color: "#334155",
                }}
              >
                {rank !== "S"
                  ? `Next rank: Level ${rank === "E" ? 10 : rank === "D" ? 25 : rank === "C" ? 50 : rank === "B" ? 100 : 200}`
                  : "Maximum Rank — Shadow Monarch"}
              </div>
            </div>
          </div>
        )}

        {tab === "train" && (
          <div>
            <div style={{ ...glassBox(), marginBottom: "12px" }}>
              <div style={sysLabel()}>▶ LOG TRAINING SESSION</div>
              {Object.entries(EXERCISE_META).map(([key, m]) => (
                <div key={key} style={{ marginBottom: "14px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "11px",
                      marginBottom: "6px",
                    }}
                  >
                    <span style={{ color: "#94a3b8" }}>
                      {m.icon} {m.label}
                    </span>
                    <span style={{ color: m.color, fontSize: "10px" }}>
                      {key === "steps" ? "1 XP/100 steps" : `${m.xp} XP/rep`}
                    </span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    placeholder={`Enter ${m.label.toLowerCase()}...`}
                    value={trainInput[key]}
                    onChange={(e) =>
                      setTrainInput((t) => ({ ...t, [key]: e.target.value }))
                    }
                    style={{
                      ...inputBase,
                      borderColor: trainInput[key]
                        ? m.color + "66"
                        : "rgba(59,130,246,0.2)",
                    }}
                  />
                </div>
              ))}
              <button onClick={logWorkout} style={primaryBtn}>
                ⚔️ &nbsp;COMPLETE TRAINING
              </button>
            </div>
            <div style={glassBox()}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <div style={{ ...sysLabel("#a5b4fc"), margin: 0 }}>
                  ▶ DAILY TARGETS
                </div>
                <button
                  onClick={() => {
                    if (goalEdit) saveGoals();
                    else {
                      setGoalInput({ ...data.dailyGoals });
                      setGoalEdit(true);
                    }
                  }}
                  style={{
                    background: "none",
                    border: "1px solid rgba(99,102,241,0.4)",
                    borderRadius: "6px",
                    color: "#818cf8",
                    cursor: "pointer",
                    fontFamily: "monospace",
                    fontSize: "11px",
                    padding: "4px 10px",
                  }}
                >
                  {goalEdit ? "✓ SAVE" : "✎ EDIT"}
                </button>
              </div>
              {Object.entries(EXERCISE_META).map(([key, m]) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "10px",
                    fontSize: "13px",
                  }}
                >
                  <span style={{ color: "#94a3b8" }}>
                    {m.icon} {m.label}
                  </span>
                  {goalEdit ? (
                    <input
                      type="number"
                      value={goalInput[key] ?? ""}
                      onChange={(e) =>
                        setGoalInput((g) => ({
                          ...g,
                          [key]: parseInt(e.target.value) || 0,
                        }))
                      }
                      style={{
                        ...inputBase,
                        width: "90px",
                        textAlign: "right",
                        padding: "5px 10px",
                      }}
                    />
                  ) : (
                    <span style={{ color: m.color, fontWeight: "bold" }}>
                      {data.dailyGoals[key].toLocaleString()} {m.unit}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "quest" && (
          <div>
            {notifPerm !== "granted" && (
              <div
                onClick={requestNotifPerm}
                style={{
                  ...glassBox({ padding: "12px 16px" }),
                  marginBottom: "12px",
                  cursor: "pointer",
                  border: "1px solid rgba(251,191,36,0.3)",
                  background: "rgba(251,191,36,0.06)",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span style={{ fontSize: "20px" }}>🔔</span>
                  <div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#fbbf24",
                        fontWeight: "bold",
                      }}
                    >
                      Enable Quest Reminders
                    </div>
                    <div
                      style={{
                        fontSize: "10px",
                        color: "#78716c",
                        marginTop: "2px",
                      }}
                    >
                      Tap to allow notifications — get reminded when a quest is
                      about to start
                    </div>
                  </div>
                  <span
                    style={{
                      color: "#fbbf24",
                      fontSize: "14px",
                      marginLeft: "auto",
                    }}
                  >
                    ›
                  </span>
                </div>
              </div>
            )}

            <div style={{ ...glassBox(), marginBottom: "12px" }}>
              <div style={sysLabel()}>▶ CREATE DAILY QUEST</div>
              <div
                style={{
                  fontSize: "10px",
                  color: "#334155",
                  marginBottom: "10px",
                  letterSpacing: "1px",
                }}
              >
                Quests repeat every day — mark done each time you complete them
              </div>
              <input
                placeholder="Quest title..."
                value={newQuest.title}
                onChange={(e) =>
                  setNewQuest((q) => ({ ...q, title: e.target.value }))
                }
                onKeyDown={(e) => e.key === "Enter" && addQuest()}
                style={{ ...inputBase, marginBottom: "8px" }}
              />
              <div
                style={{ display: "flex", gap: "8px", marginBottom: "12px" }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "9px",
                      color: "#334155",
                      marginBottom: "4px",
                      letterSpacing: "1px",
                    }}
                  >
                    START TIME (for reminders)
                  </div>
                  <input
                    type="time"
                    value={newQuest.time}
                    onChange={(e) =>
                      setNewQuest((q) => ({ ...q, time: e.target.value }))
                    }
                    style={{ ...inputBase }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "9px",
                      color: "#334155",
                      marginBottom: "4px",
                      letterSpacing: "1px",
                    }}
                  >
                    TYPE
                  </div>
                  <select
                    value={newQuest.type}
                    onChange={(e) =>
                      setNewQuest((q) => ({ ...q, type: e.target.value }))
                    }
                    style={{ ...inputBase }}
                  >
                    <option value="quest">⚔️ Quest — Task to do</option>
                    <option value="goal">🎯 Goal — Commitment</option>
                  </select>
                </div>
              </div>

              <div
                style={{ display: "flex", gap: "8px", marginBottom: "14px" }}
              >
                {[
                  {
                    type: "quest",
                    c: "#3b82f6",
                    icon: "⚔️",
                    title: "Quest",
                    desc: "Action tasks — workout, read, study. Mark done when you finish.",
                  },
                  {
                    type: "goal",
                    c: "#a855f7",
                    icon: "🎯",
                    title: "Goal",
                    desc: "Daily commitments — no junk food, sleep early. Builds a streak.",
                  },
                ].map(({ type, c, icon, title, desc }) => (
                  <div
                    key={type}
                    onClick={() => setNewQuest((q) => ({ ...q, type }))}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      background:
                        newQuest.type === type
                          ? `${c}18`
                          : "rgba(15,23,42,0.5)",
                      border: `1px solid ${newQuest.type === type ? c + "66" : "rgba(59,130,246,0.1)"}`,
                      transition: "all 0.2s",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        color: c,
                        fontWeight: "bold",
                        marginBottom: "3px",
                      }}
                    >
                      {icon} {title}
                    </div>
                    <div
                      style={{
                        fontSize: "9px",
                        color: "#475569",
                        lineHeight: "1.4",
                      }}
                    >
                      {desc}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={addQuest} style={primaryBtn}>
                + &nbsp;ADD TO DAILY ROUTINE
              </button>
            </div>

            <div style={glassBox()}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <div style={{ ...sysLabel(), margin: 0 }}>▶ DAILY ROUTINE</div>
                <span style={{ fontSize: "10px", color: "#475569" }}>
                  {questsDone}/{questsTotal} done today
                </span>
              </div>
              {sortedSchedule.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    color: "#334155",
                    fontSize: "12px",
                    padding: "24px 0",
                  }}
                >
                  No quests yet. Add your daily routine above.
                </div>
              ) : (
                sortedSchedule.map((s) => {
                  const status = getQuestStatus(s, todayStr),
                    ss = STATUS_STYLE[status],
                    isGoal = s.type === "goal";
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px",
                        marginBottom: "6px",
                        borderRadius: "8px",
                        background:
                          status === "now"
                            ? "rgba(239,68,68,0.07)"
                            : status === "soon"
                              ? "rgba(251,191,36,0.06)"
                              : "rgba(15,23,42,0.5)",
                        border: `1px solid ${status === "now" ? "rgba(239,68,68,0.3)" : status === "soon" ? "rgba(251,191,36,0.2)" : status === "done" ? "rgba(59,130,246,0.12)" : "rgba(59,130,246,0.08)"}`,
                      }}
                    >
                      <div
                        onClick={() => toggleQuest(s.id)}
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "4px",
                          flexShrink: 0,
                          cursor: "pointer",
                          border: `1px solid ${status === "done" ? "#3b82f6" : "rgba(59,130,246,0.3)"}`,
                          background:
                            status === "done"
                              ? "rgba(59,130,246,0.2)"
                              : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#60a5fa",
                          fontSize: "11px",
                          transition: "all 0.2s",
                        }}
                      >
                        {status === "done" ? "✓" : ""}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            flexWrap: "wrap",
                            marginBottom: "2px",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "12px",
                              color: status === "done" ? "#334155" : "#cbd5e1",
                              textDecoration:
                                status === "done" ? "line-through" : "none",
                            }}
                          >
                            {s.title}
                          </span>
                          {ss.label && (
                            <span
                              style={{
                                fontSize: "9px",
                                padding: "1px 6px",
                                borderRadius: "3px",
                                background: ss.bg,
                                color: ss.color,
                                fontWeight: "bold",
                                letterSpacing: "1px",
                                animation:
                                  status === "now"
                                    ? "nowPulse 1.5s ease infinite"
                                    : "none",
                              }}
                            >
                              {ss.label}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                          }}
                        >
                          {s.time && (
                            <span
                              style={{
                                fontSize: "10px",
                                color:
                                  status === "now"
                                    ? "#f87171"
                                    : status === "soon"
                                      ? "#fbbf24"
                                      : "#334155",
                              }}
                            >
                              ⏰ {formatTime12(s.time)}
                            </span>
                          )}
                          {isGoal && (s.goalStreak || 0) > 0 && (
                            <span style={{ fontSize: "9px", color: "#f97316" }}>
                              🔥{s.goalStreak}d
                            </span>
                          )}
                          <span
                            style={{
                              fontSize: "9px",
                              color: isGoal ? "#a855f7" : "#3b82f6",
                              padding: "1px 5px",
                              borderRadius: "3px",
                              background: isGoal
                                ? "rgba(168,85,247,0.1)"
                                : "rgba(59,130,246,0.1)",
                            }}
                          >
                            {isGoal ? "GOAL" : "QUEST"}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeQuest(s.id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#1e3a5f",
                          cursor: "pointer",
                          fontSize: "16px",
                          padding: "0 2px",
                          lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === "stats" && (
          <div>
            <div style={{ ...glassBox(), marginBottom: "12px" }}>
              <div style={sysLabel("#a5b4fc")}>▶ ATTRIBUTE WINDOW</div>
              {[
                {
                  key: "STR",
                  label: "STRENGTH",
                  desc: "Push-Up Power",
                  color: "#f87171",
                  val: stats.STR,
                },
                {
                  key: "END",
                  label: "ENDURANCE",
                  desc: "Steps Driven",
                  color: "#38bdf8",
                  val: stats.END,
                },
                {
                  key: "AGI",
                  label: "AGILITY",
                  desc: "Squat Explosiveness",
                  color: "#4ade80",
                  val: stats.AGI,
                },
                {
                  key: "PER",
                  label: "PERCEPTION",
                  desc: "Pull-Up Mastery",
                  color: "#fb923c",
                  val: stats.PER,
                },
                {
                  key: "INT",
                  label: "INTELLIGENCE",
                  desc: "Level Achieved",
                  color: "#a5b4fc",
                  val: stats.INT,
                },
              ].map(({ key, label, desc, color, val }) => (
                <div key={key} style={{ marginBottom: "14px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "11px",
                      marginBottom: "5px",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          color,
                          fontWeight: "bold",
                          marginRight: "8px",
                        }}
                      >
                        {key}
                      </span>
                      <span style={{ color: "#475569" }}>{label}</span>
                      <span
                        style={{
                          color: "#1e3a5f",
                          marginLeft: "8px",
                          fontSize: "9px",
                        }}
                      >
                        — {desc}
                      </span>
                    </div>
                    <span style={{ color, fontWeight: "bold" }}>{val}</span>
                  </div>
                  <div
                    style={{
                      height: "6px",
                      background: "#0f172a",
                      borderRadius: "3px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${Math.min((val / Math.max(val, 50)) * 100, 100)}%`,
                        background: `linear-gradient(90deg,${color},${color}88)`,
                        borderRadius: "3px",
                        boxShadow: `0 0 6px ${color}66`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div style={glassBox()}>
              <div style={sysLabel("#fb923c")}>▶ ALL-TIME RECORDS</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                }}
              >
                {[
                  {
                    label: "Push-Ups",
                    value: data.totalWorkouts.pushups.toLocaleString(),
                    unit: "reps",
                    color: "#f87171",
                  },
                  {
                    label: "Pull-Ups",
                    value: data.totalWorkouts.pullups.toLocaleString(),
                    unit: "reps",
                    color: "#fb923c",
                  },
                  {
                    label: "Squats",
                    value: data.totalWorkouts.squats.toLocaleString(),
                    unit: "reps",
                    color: "#4ade80",
                  },
                  {
                    label: "Steps",
                    value: data.totalWorkouts.steps.toLocaleString(),
                    unit: "total",
                    color: "#38bdf8",
                  },
                  {
                    label: "Level",
                    value: `${data.level}`,
                    unit: "",
                    color: "#a5b4fc",
                  },
                  {
                    label: "Streak",
                    value: `${data.streakDays}d`,
                    unit: "",
                    color: "#f97316",
                  },
                ].map(({ label, value, unit, color }) => (
                  <div
                    key={label}
                    style={{
                      background: "rgba(15,23,42,0.9)",
                      border: `1px solid ${color}22`,
                      borderRadius: "10px",
                      padding: "10px 12px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "9px",
                        color: "#334155",
                        marginBottom: "4px",
                        letterSpacing: "1px",
                      }}
                    >
                      {label.toUpperCase()}
                    </div>
                    <div
                      style={{
                        fontSize: "20px",
                        fontWeight: "bold",
                        color,
                        lineHeight: 1,
                      }}
                    >
                      {value}
                    </div>
                    {unit && (
                      <div
                        style={{
                          fontSize: "9px",
                          color: "#334155",
                          marginTop: "2px",
                        }}
                      >
                        {unit}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          background: "rgba(2,8,23,0.97)",
          borderTop: "1px solid rgba(59,130,246,0.2)",
          display: "flex",
          backdropFilter: "blur(8px)",
        }}
      >
        {[
          { id: "home", label: "HOME", icon: "⬡" },
          { id: "train", label: "TRAIN", icon: "⚔" },
          { id: "quest", label: "QUESTS", icon: "◈" },
          { id: "stats", label: "STATS", icon: "▣" },
        ].map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              flex: 1,
              background: "none",
              border: "none",
              padding: "14px 4px 12px",
              cursor: "pointer",
              borderTop:
                tab === id ? "2px solid #3b82f6" : "2px solid transparent",
              color: tab === id ? "#60a5fa" : "#334155",
              fontFamily: "'Courier New',monospace",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "3px",
              transition: "color 0.2s",
            }}
          >
            <span style={{ fontSize: "18px" }}>{icon}</span>
            <span style={{ fontSize: "8px", letterSpacing: "1.5px" }}>
              {label}
            </span>
          </button>
        ))}
      </div>

      <style>{`
        @keyframes slideDown { from{opacity:0;transform:translateX(-50%) translateY(-12px)}to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes fadeInOut { 0%{opacity:0}20%{opacity:1}80%{opacity:1}100%{opacity:0} }
        @keyframes nowPulse  { 0%,100%{opacity:1}50%{opacity:0.5} }
        input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
        input[type=number]{-moz-appearance:textfield}
        input[type=time]::-webkit-calendar-picker-indicator{filter:invert(0.4)}
        select option{background:#0f172a;color:#e2e8f0}
        *{scrollbar-width:thin;scrollbar-color:#1e3a5f #020817}
      `}</style>
    </div>
  );
}
