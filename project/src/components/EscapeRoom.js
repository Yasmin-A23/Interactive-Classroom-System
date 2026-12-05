import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./EscapeRoom.css";
import ClassroomHeader from "./ClassroomHeader";


const createLevel = (number, type = "multiple") => ({
  id: `${Date.now()}-${number}-${Math.random().toString(16).slice(2)}`,
  title: `Level ${number}`,
  type,
  question: "",
  options: ["", "", "", ""],
  answer: "",
  hint: "",
});

const sampleLevels = [
  {
    id: "sample-1",
    title: "Level 1 · The First Clue",
    type: "multiple",
    question: "Which HTML element is used to create a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: "<a>",
    hint: "It is a short element name that stands for anchor.",
  },
  {
    id: "sample-2",
    title: "Level 2 · True or False",
    type: "boolean",
    question: "CSS is used to style the appearance of a web page.",
    options: ["True", "False"],
    answer: "True",
    hint: "Think about colours, spacing, and fonts.",
  },
  {
    id: "sample-3",
    title: "Level 3 · Short Answer",
    type: "short",
    question: "Which JavaScript keyword declares a variable that can be reassigned?",
    options: [],
    answer: "let",
    hint: "It has three letters and is not const.",
  },
  {
    id: "sample-4",
    title: "Level 4 · Final Challenge",
    type: "short",
    question: "A web page needs structure, styling, and behaviour. Name the language commonly used for its styling.",
    options: [],
    answer: "css",
    hint: "It stands for Cascading Style Sheets.",
  },
];

const defaultActivity = {
  title: "The Web Developer's Mission",
  description: "Solve each challenge to unlock the next stage and complete the mission.",
  course: "Introduction To Programming",
  timeLimit: 10,
  levels: sampleLevels,
};

function normalise(value) {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

function EscapeRoom() {
  const navigate = useNavigate();

const location = useLocation();

const courseId =
  location.state?.courseId ||
  sessionStorage.getItem("selectedCourseId");

  useEffect(() => {
  const token = sessionStorage.getItem("teacherToken");

  if (!token) {
    navigate("/", { replace: true });
    return;
  }

  if (!courseId) {
    navigate("/courses", { replace: true });
  }
}, [courseId, navigate]);



  const [activity, setActivity] = useState(defaultActivity);
const [rooms, setRooms] = useState([]);
const [roomsLoading, setRoomsLoading] = useState(false);
const [roomsError, setRoomsError] = useState("");
const [roomBusy, setRoomBusy] = useState(false);

const baseUrl =
  `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId || "")}/escape-rooms`;

async function roomRequest(url, method = "GET") {
  const token = sessionStorage.getItem("teacherToken");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}
  const [view, setView] = useState("home");
  const [currentLevel, setCurrentLevel] = useState(0);
  const [completed, setCompleted] = useState([]);
  const [response, setResponse] = useState("");
  const [feedback, setFeedback] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(defaultActivity.timeLimit * 60);
  const [startedAt, setStartedAt] = useState(null);
  const [finishedAt, setFinishedAt] = useState(null);
  const [hintUsed, setHintUsed] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [saving, setSaving] = useState(false);
const [saveError, setSaveError] = useState("");
const [savedRoomId, setSavedRoomId] = useState(null);

  const [sourceText, setSourceText] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [aiCount, setAiCount] = useState(8);
  const [aiThinking, setAiThinking] = useState("Mixed");
  const [aiTypes, setAiTypes] = useState(["multiple", "boolean"]);
  const [aiBloomLevels, setAiBloomLevels] = useState(["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiNotice, setAiNotice] = useState("");
  useEffect(() => {
  let cancelled = false;

  setRooms([]);
  setRoomsError("");

  if (!courseId || view !== "home") {
    setRoomsLoading(false);
    return;
  }

  setRoomsLoading(true);

  roomRequest(baseUrl)
    .then((data) => {
      if (!cancelled) setRooms(data);
    })
    .catch((error) => {
      if (!cancelled) setRoomsError(error.message);
    })
    .finally(() => {
      if (!cancelled) setRoomsLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, [baseUrl, courseId, view]);

  const totalLevels = activity.levels.length;
  const progress = totalLevels ? Math.round((completed.length / totalLevels) * 100) : 0;
  const isFinished = completed.length === totalLevels && totalLevels > 0;
  const score = Math.max(0, completed.length * 100 - hintUsed.length * 10);
  const elapsedSeconds = startedAt
    ? Math.max(0, Math.floor(((finishedAt || Date.now()) - startedAt) / 1000))
    : 0;
  const activeLevel = activity.levels[currentLevel];

  useEffect(() => {
    if (view !== "game" || isFinished || !startedAt) return undefined;
    if (secondsLeft <= 0) {
      setFeedback("Time is up. You can restart the preview and try again.");
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, isFinished, startedAt, secondsLeft]);

  useEffect(() => {
    if (view === "game" && isFinished && !finishedAt) setFinishedAt(Date.now());
  }, [view, isFinished, finishedAt]);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [secondsLeft]);

  const updateActivity = (field, value) => {
    setActivity((previous) => ({ ...previous, [field]: value }));
    setDraftSaved(false);
  };

  const updateLevel = (index, field, value) => {
  setActivity((previous) => ({
    ...previous,

    levels: previous.levels.map((level, i) => {
      if (i !== index) return level;

      if (field === "type") {
        return {
          ...level,
          type: value,
          answer: "",
          options:
            value === "multiple"
              ? ["", "", "", ""]
              : value === "boolean"
              ? ["True", "False"]
              : [],
        };
      }

      return {
        ...level,
        [field]: value,
      };
    }),
  }));

  setDraftSaved(false);
};
  const updateOption = (index, optionIndex, value) => {
    setActivity((previous) => ({
      ...previous,
      levels: previous.levels.map((level, i) =>
        i === index
          ? { ...level, options: level.options.map((option, j) => j === optionIndex ? value : option) }
          : level
      ),
    }));
    setDraftSaved(false);
  };

  const changeLevelCount = (count) => {
    const nextCount = Math.max(1, Math.min(8, Number(count) || 1));
    setActivity((previous) => {
      const levels = [...previous.levels];
      while (levels.length < nextCount) levels.push(createLevel(levels.length + 1));
      return { ...previous, levels: levels.slice(0, nextCount) };
    });
    setDraftSaved(false);
  };

const saveDraft = async () => {
  if (!courseId) {
    setSaveError("Please select a course first.");
    setDraftSaved(false);
    return;
  }

  if (!activity.title.trim()) {
    setSaveError("Please enter an activity title.");
    return;
  }

  const token = sessionStorage.getItem("teacherToken");

  if (!token) {
    setSaveError("Your session has expired. Please log in again.");
    return;
  }

  setSaving(true);
  setSaveError("");
  setDraftSaved(false);

  try {
    const payload = {
      title: activity.title.trim(),
      description: activity.description,
      timeLimit: Number(activity.timeLimit),
      levels: activity.levels.map((level) => ({
        id: String(level.id),
        type: level.type,
        question: level.question,
options:
  level.type === "multiple"
    ? level.options.filter((option) => option.trim())
    : level.type === "boolean"
    ? ["True", "False"]
    : [],        answer: level.answer,
        hint: level.hint || "",
        bloomLevel: level.bloomLevel || "",
thinkingType: level.thinkingType || "",
explanation: level.explanation || "",
sourceReference: level.sourceReference || "",
      })),
    };

    const baseUrl =
      `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/escape-rooms`;

    const url = savedRoomId
      ? `${baseUrl}/${savedRoomId}`
      : baseUrl;

    const response = await fetch(url, {
      method: savedRoomId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save Escape Room.");
    }

    setSavedRoomId(data.room._id);
    setDraftSaved(true);

    console.log("Escape Room saved to MongoDB:", data.room);
  } catch (error) {
    console.error("Escape Room save error:", error);
    setSaveError(error.message || "Unable to save Escape Room.");
  } finally {
    setSaving(false);
  }
};

const createNew = () => {
  setSavedRoomId(null);

  setActivity({
    title: "",
    description: "",
    course: courseId || "",
    timeLimit: 10,
    levels: [createLevel(1)],
  });

  setDraftSaved(false);
  setSaveError("");
  setFeedback("");
  setSourceText("");
  setSourceName("");
  setAiError("");
  setAiNotice("");
  setView("builder");
};

const openRoom = async (id) => {
  setRoomBusy(true);
  setRoomsError("");

  try {
    const room = await roomRequest(`${baseUrl}/${id}`);

    setActivity({
      ...room,
      course: courseId,
    });

    setSavedRoomId(room._id);
    setDraftSaved(false);
    setSaveError("");
    setFeedback("");
    setSourceText("");
    setSourceName("");
    setAiError("");
    setAiNotice("");
    setView("builder");

  } catch (error) {
    setRoomsError(error.message);
  } finally {
    setRoomBusy(false);
  }
};

const deleteRoom = async (id) => {
  if (!window.confirm("Delete this Escape Room permanently?")) {
    return;
  }

  setRoomBusy(true);
  setRoomsError("");

  try {
    await roomRequest(`${baseUrl}/${id}`, "DELETE");

    setRooms((previous) =>
      previous.filter((room) => room._id !== id)
    );

    if (savedRoomId === id) {
      setSavedRoomId(null);
    }

  } catch (error) {
    setRoomsError(error.message);
  } finally {
    setRoomBusy(false);
  }
};


  const startPreview = () => {
    if (!activity.title.trim() || !activity.levels.length) {
      setFeedback("Add an activity title and at least one level before starting.");
      setView("builder");
      return;
    }
    const missing = activity.levels.findIndex((level) =>
      !level.question.trim() || !level.answer.trim() ||
      (level.type === "multiple" && level.options.filter(Boolean).length < 2)
    );
    if (missing !== -1) {
      setFeedback(`Please complete the question, answer, and options for Level ${missing + 1}.`);
      setView("builder");
      return;
    }
    setCurrentLevel(0);
    setCompleted([]);
    setResponse("");
    setFeedback("");
    setHintUsed([]);
    setShowHint(false);
    setFinishedAt(null);
    setStartedAt(Date.now());
    setSecondsLeft(Math.max(1, Number(activity.timeLimit) || 10) * 60);
    setView("game");
  };

  const checkAnswer = (event) => {
    event.preventDefault();
if (
  !activeLevel ||
  secondsLeft <= 0 ||
  completed.includes(activeLevel.id)
) return;    if (normalise(response) === normalise(activeLevel.answer)) {
      const nextCompleted = [...completed, activeLevel.id];
      setCompleted(nextCompleted);
      setFeedback("Correct! Level unlocked.");
      setResponse("");
      setShowHint(false);
      if (currentLevel < totalLevels - 1) {
        window.setTimeout(() => {
          setCurrentLevel((value) => Math.min(value + 1, totalLevels - 1));
          setFeedback("");
        }, 650);
      }
    } else {
      setFeedback("Not quite. Try again!");
    }
  };

  const useHint = () => {
    if (!activeLevel?.hint) {
      setFeedback("No hint has been added for this level.");
      return;
    }
    setShowHint(true);
    setHintUsed((previous) => previous.includes(activeLevel.id) ? previous : [...previous, activeLevel.id]);
  };

  const restartGame = () => {
    setCurrentLevel(0);
    setCompleted([]);
    setResponse("");
    setFeedback("");
    setHintUsed([]);
    setShowHint(false);
    setFinishedAt(null);
    setStartedAt(Date.now());
    setSecondsLeft(Math.max(1, Number(activity.timeLimit) || 10) * 60);
  };

  const backToBuilder = () => {
    setView("builder");
    setFeedback("");
  };

  const addLevel = () => changeLevelCount(activity.levels.length + 1);
  const removeLevel = (index) => {
    if (activity.levels.length <= 1) return;
    updateActivity("levels", activity.levels.filter((_, i) => i !== index));
  };

  const handleSourceFile = (file) => {
    if (!file) return;
    const extension = file.name.split(".").pop().toLowerCase();
    if (!["txt", "md"].includes(extension)) {
      setAiError("For this version, upload a .txt or .md file. You can copy text from PDF, PowerPoint, or Word into the lecture text box.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSourceText(String(reader.result || ""));
      setSourceName(file.name);
      setAiError("");
      setAiNotice(`Loaded ${file.name}. Review the extracted text before generating.`);
    };
    reader.onerror = () => setAiError("Could not read this file. Please try another text file.");
    reader.readAsText(file);
  };

  const generateWithAI = async () => {
    if (sourceText.trim().length < 80) {
      setAiError("Please provide at least 80 characters of lecture content so the questions can be grounded in the material.");
      return;
    }
    if (!aiTypes.length || !aiBloomLevels.length) {
      setAiError("Select at least one question format and one Bloom's Taxonomy level.");
      return;
    }
    setAiLoading(true);
    setAiError("");
    setAiNotice("");
    try {
      const response = await fetch("http://127.0.0.1:5001/api/escape-room/generate-questions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("teacherToken")}`,
  },
      
        body: JSON.stringify({
          material: sourceText.slice(0, 30000),
          count: Number(aiCount),
          thinkingMode: aiThinking,
          bloomLevels: aiBloomLevels,
          questionTypes: aiTypes,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Question generation failed.");
      const generated = (data.questions || []).map((q, index) => ({
        id: `ai-${Date.now()}-${index}`,
        title: `Level ${index + 1} · ${q.bloomLevel || "Challenge"}`,
        type: q.type === "boolean" ? "boolean" : "multiple",
        question: q.question || "",
        options: q.type === "boolean" ? ["True", "False"] : (q.options || []).slice(0, 4),
        answer: String(q.answer ?? ""),
        hint: q.hint || "",
        bloomLevel: q.bloomLevel || "Understand",
        thinkingType: ["Analyze", "Evaluate", "Create"].includes(q.bloomLevel) ? "HOTS" : "LOTS",
        explanation: q.explanation || "",
        sourceReference: q.sourceReference || "",
      }));
      if (!generated.length) throw new Error("The AI returned no usable questions. Try adding more lecture text.");
      setActivity(previous => ({ ...previous, levels: generated.slice(0, 8) }));
      setDraftSaved(false);
      setAiNotice(
  data.warning ||
  `Generated ${generated.length} questions successfully. Review and edit each question and answer before saving or previewing.`
);

    } catch (error) {
      setAiError(error.message || "Could not connect to the AI service. Check that the backend is running and the API key is configured.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="escape-page">
      <div className="escape-bg-grid" />
      <div className="escape-glow escape-glow-a" />
      <div className="escape-glow escape-glow-b" />

     <ClassroomHeader />

      <main className="escape-main">
        <button
  type="button"
  className="escape-back-button"
  onClick={() =>
    navigate("/activities", {
      state: { courseId }
    })
  }
>
  ← Back to Classroom Activities
</button>
        <section className="escape-hero">
          <div>
            <span className="escape-eyebrow">CLASSIVE · INTERACTIVE LEARNING</span>
            <h1><span>Escape Room</span></h1>
            <p>Design an adventure, solve the clues, and unlock every level.</p>
          </div>
          <div className="escape-hero-symbol" aria-hidden="true">⌑</div>
        </section>

        {view !== "home" && <div className="escape-tabs">
          <button className={view === "builder" ? "active" : ""} onClick={backToBuilder} type="button">✦ Create Activity</button>
          <button className={view === "game" ? "active" : ""} onClick={startPreview} type="button">▷ Play Preview</button>
          <button type="button" onClick={() => setView("home")}>⌂ Escape Room Home</button>
<span>Save your activity to MongoDB</span>
        </div>}

        {view === "home" ? (
          <section className="escape-home">
            <div className="escape-home-copy">
              <span className="escape-kicker">YOUR NEXT CLASSROOM ADVENTURE</span>
              <h2>Unlock knowledge.<br/><em>Escape the ordinary.</em></h2>
              <p>Build a learning mission filled with clues, puzzles and challenges. Complete every level to reveal the final victory.</p>
              <div className="escape-home-actions">

  <button
    className="escape-primary-button"
    type="button"
    onClick={createNew}
disabled={roomBusy || !courseId}  >
    ＋ Create Escape Room <span>→</span>
  </button>

  <button
    className="escape-secondary-button"
    type="button"
    disabled={roomBusy}
    onClick={() => {
      setSavedRoomId(null);
      setActivity({
        ...defaultActivity,
        course: courseId || "Sample",
      });
      setDraftSaved(false);
      setSaveError("");
      setFeedback("");
      setSourceText("");
      setSourceName("");
      setAiError("");
      setAiNotice("");
      setView("builder");
    }}
  >
    ▷ Load Sample Mission
  </button>

</div>
              <div className="escape-home-facts"><span>✦ 1–8 LEVELS</span><span>◷ CUSTOM TIMER</span><span>♢ HINTS & POINTS</span></div>
            </div>
            <div className="escape-adventure-art" aria-label="Illustration of a glowing escape room doorway">
              <div className="escape-orbit orbit-one"></div><div className="escape-orbit orbit-two"></div>
              <div className="escape-door"><div className="escape-door-inner"><span>✦</span><b>?</b><small>THE UNKNOWN</small></div></div>
              <div className="escape-floating escape-float-key">🗝️</div>
              <div className="escape-floating escape-float-star">✧</div>
              <div className="escape-floating escape-float-lock">🔐</div>
              <div className="escape-art-caption">MISSION 01 <strong>THE FIRST CLUE</strong></div>
            </div>
            <div className="escape-home-bottom">
              <article><span>01</span><b>Create your mission</b><p>Write questions, add clues and choose your levels.</p></article>
              <article><span>02</span><b>Unlock each challenge</b><p>Answer correctly to reveal the next locked stage.</p></article>
              <article><span>03</span><b>Complete the mission</b><p>Track your progress, score and completion time.</p></article>
            </div>
            <section className="escape-saved-section">

  <div className="escape-saved-heading">
    <div>
      <span className="escape-kicker">
        YOUR ACTIVITIES
      </span>

      <h2>My Escape Rooms</h2>

      <p>Manage your saved classroom adventures.</p>
    </div>

    <span className="escape-course-tag">
      {courseId || "No course selected"}
    </span>
  </div>

  {!courseId && (
    <p>Select a course from Courses first.</p>
  )}

  {roomsLoading && (
    <p>Loading activities...</p>
  )}

  {roomsError && (
    <p className="escape-inline-error" role="alert">
      {roomsError}
    </p>
  )}

  {courseId &&
    !roomsLoading &&
    !roomsError &&
    rooms.length === 0 && (
      <div className="escape-empty-rooms">
        <span>◇</span>
        <h3>No Escape Rooms yet</h3>
        <p>Create your first classroom adventure.</p>
      </div>
  )}

  <div className="escape-saved-grid">

    {rooms.map((room) => (
      <article
        className="escape-saved-card"
        key={room._id}
      >

        <div className="escape-saved-card-top">
          <div className="escape-saved-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="5" />
              <path d="M12 12l9 9M17 17l3-3M14 14l3-3" />
            </svg>
          </div>

          <span className="escape-saved-label">
            SAVED MISSION
          </span>
        </div>

        <h3>{room.title}</h3>

        <p className="escape-saved-description">
          {room.description || "No description provided."}
        </p>

        <div className="escape-saved-stats">

          <div>
            <span>Levels</span>
            <strong>{room.levels?.length || 0}</strong>
          </div>

          <div>
            <span>Time limit</span>
            <strong>{room.timeLimit} min</strong>
          </div>

        </div>

        <div className="escape-saved-actions">

          <button
            type="button"
            className="escape-primary-button"
            onClick={() => openRoom(room._id)}
            disabled={roomBusy}
          >
            Open / Edit →
          </button>

          <button
            type="button"
            className="escape-delete-button"
            onClick={() => deleteRoom(room._id)}
            disabled={roomBusy}
            aria-label={`Delete ${room.title}`}
            title="Delete activity"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18M8 6V3h8v3" />
              <path d="M5 6l1 15h12l1-15M10 10v7M14 10v7" />
            </svg>
          </button>

        </div>

      </article>
    ))}

  </div>

</section>

          </section>
        ) : view === "builder" ? (
          <div className="escape-builder-layout">
            <section className="escape-panel escape-builder-panel">
              <div className="escape-ai-generator">
                <div className="escape-ai-heading">
                  <div><span className="escape-kicker">SMART QUESTION CREATION</span><h2>AI Question Generator</h2><p>Turn lecture content into reviewable Escape Room questions using Bloom's Taxonomy.</p></div>
                  <span className="escape-ai-icon">✦ AI</span>
                </div>
                <div className="escape-ai-source-grid">
                  <label className="escape-field escape-field-wide"><span>Upload lecture text (.txt or .md)</span><input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={(e) => handleSourceFile(e.target.files?.[0])} /></label>
                  {sourceName && <span className="escape-ai-file">📄 {sourceName}</span>}
                  <label className="escape-field escape-field-wide"><span>Or paste lecture content</span><textarea rows="5" value={sourceText} onChange={(e) => { setSourceText(e.target.value); setAiError(""); }} placeholder="Paste lecture notes, definitions, examples, and key concepts here..." /></label>
                </div>
                <div className="escape-ai-settings">
                  <label className="escape-field"><span>Number of questions (1–8)</span><input type="number" min="1" max="8" value={aiCount} onChange={(e) => setAiCount(Math.max(1, Math.min(8, Number(e.target.value) || 1)))} /></label>
                  <label className="escape-field"><span>Thinking level</span><select value={aiThinking} onChange={(e) => setAiThinking(e.target.value)}><option value="LOTS">Low-level thinking (LOTS)</option><option value="HOTS">High-level thinking (HOTS)</option><option value="Mixed">Mixed LOTS + HOTS</option></select></label>
                </div>
                <div className="escape-ai-choice-group"><strong>Bloom's Taxonomy levels</strong><div className="escape-ai-checks">{["Remember", "Understand", "Apply", "Analyze", "Evaluate", "Create"].map(level => <label key={level}><input type="checkbox" checked={aiBloomLevels.includes(level)} onChange={e => setAiBloomLevels(old => e.target.checked ? [...old, level] : old.filter(x => x !== level))} /> {level}</label>)}</div></div>
                <div className="escape-ai-choice-group"><strong>Question formats</strong><div className="escape-ai-checks">{[{id:"multiple",label:"Multiple Choice"},{id:"boolean",label:"True / False"}].map(type => <label key={type.id}><input type="checkbox" checked={aiTypes.includes(type.id)} onChange={e => setAiTypes(old => e.target.checked ? [...old, type.id] : old.filter(x => x !== type.id))} /> {type.label}</label>)}</div></div>
                <button type="button" className="escape-primary-button escape-ai-generate" onClick={generateWithAI} disabled={aiLoading}>{aiLoading ? "Generating questions…" : "✦ Generate Questions with AI →"}</button>
                {aiError && <p className="escape-ai-error" role="alert">{aiError}</p>}
                {aiNotice && <p className="escape-ai-notice" role="status">{aiNotice}</p>}
                <p className="escape-ai-footnote">
  Powered by Ollama and Qwen 2.5.
  Lecture content is processed locally without being sent
  to external AI providers.
  Teachers should review all generated questions and answers
  before saving the activity.
</p>
              </div>
              <div className="escape-panel-heading">
                <div><span className="escape-kicker">ACTIVITY SETUP</span><h2>Create your mission</h2></div>
                <span className="escape-heading-icon">✎</span>
              </div>

              <div className="escape-form-grid">
                <label className="escape-field escape-field-wide">
                  <span>Activity title</span>
                  <input value={activity.title} onChange={(e) => updateActivity("title", e.target.value)} placeholder="e.g. The Web Developer's Mission" />
                </label>
                <label className="escape-field escape-field-wide">
                  <span>Description</span>
                  <textarea rows="2" value={activity.description} onChange={(e) => updateActivity("description", e.target.value)} placeholder="Describe the mission for your class..." />
                </label>
                <label className="escape-field">
  <span>Selected Course</span>
  <input
    value={courseId || "No course selected"}
    readOnly
  />
</label>
                
                <label className="escape-field">
                  <span>Number of levels (1–8)</span>
                  <input type="number" min="1" max="8" value={activity.levels.length} onChange={(e) => changeLevelCount(e.target.value)} />
                </label>
                <label className="escape-field">
                  <span>Time limit (minutes)</span>
                  <input type="number" min="1" max="120" value={activity.timeLimit} onChange={(e) => updateActivity("timeLimit", Math.max(1, Number(e.target.value) || 1))} />
                </label>
              </div>

              <div className="escape-level-editor-heading">
                <div><span className="escape-kicker">CHALLENGE DESIGN</span><h3>Build your levels</h3></div>
                <button type="button" className="escape-outline-button" onClick={addLevel} disabled={activity.levels.length >= 8}>＋ Add level</button>
              </div>

              <div className="escape-editor-list">
                {activity.levels.map((level, index) => (
                  <article className="escape-editor-card" key={level.id}>
                    <div className="escape-editor-top">
                      <span className="escape-level-number">{String(index + 1).padStart(2, "0")}</span>
                      <div><strong>Level {index + 1}</strong>{level.bloomLevel && <small className="escape-bloom-tag">{level.bloomLevel} · {level.thinkingType}</small>}<small>{["MULTIPLE CHOICE", "TRUE / FALSE", "SHORT ANSWER", "FINAL CHALLENGE"][index] || "CHALLENGE"}</small></div>
                      {activity.levels.length > 1 && <button type="button" className="escape-remove" onClick={() => removeLevel(index)} aria-label={`Remove level ${index + 1}`}>×</button>}
                    </div>
                    <div className="escape-form-grid">
                      <label className="escape-field">
                        <span>Question type</span>
                        <select value={level.type} onChange={(e) => updateLevel(index, "type", e.target.value)}>
                          <option value="multiple">Multiple choice</option>
                          <option value="boolean">True or False</option>
                          <option value="short">Short answer / Puzzle</option>
                        </select>
                      </label>
                      <label className="escape-field escape-field-wide">
                        <span>Question</span>
                        <textarea rows="2" value={level.question} onChange={(e) => updateLevel(index, "question", e.target.value)} placeholder="Write the challenge question..." />
                      </label>
                      {level.type === "multiple" && (
                        <div className="escape-field escape-field-wide">
                          <span>Answer options</span>
                          <div className="escape-options-grid">
                            {level.options.map((option, optionIndex) => (
                              <input key={optionIndex} value={option} onChange={(e) => updateOption(index, optionIndex, e.target.value)} placeholder={`Option ${optionIndex + 1}`} />
                            ))}
                          </div>
                        </div>
                      )}
                      {level.type === "boolean" && (
                        <label className="escape-field">
                          <span>Correct answer</span>
                          <select value={level.answer} onChange={(e) => updateLevel(index, "answer", e.target.value)}>
                            <option value="">Select answer</option><option value="True">True</option><option value="False">False</option>
                          </select>
                        </label>
                      )}
                      {level.type !== "boolean" && (
                        <label className="escape-field">
                          <span>Correct answer</span>
                          <input value={level.answer} onChange={(e) => updateLevel(index, "answer", e.target.value)} placeholder="Enter the exact answer" />
                        </label>
                      )}
                      <label className="escape-field">
                        <span>Optional hint</span>
                        <input value={level.hint} onChange={(e) => updateLevel(index, "hint", e.target.value)} placeholder="Give students a clue..." />
                      </label>
                      {level.explanation && <p className="escape-ai-question-note"><strong>AI explanation:</strong> {level.explanation}</p>}
                      {level.sourceReference && <p className="escape-ai-question-note"><strong>Source:</strong> {level.sourceReference}</p>}
                    </div>
                  </article>
                ))}
              </div>

              <div className="escape-builder-actions">
<button
  type="button"
  className="escape-secondary-button"
  onClick={saveDraft}
  disabled={saving}
>
  {saving ? "Saving..." : "Save to Database"}
</button>                <button type="button" className="escape-primary-button" onClick={startPreview}>Preview Activity <span>→</span></button>
              </div>
{draftSaved && (
  <p className="escape-inline-success">
    ✓ Escape Room saved successfully to MongoDB!
  </p>
)}

{saveError && (
  <p className="escape-inline-error" role="alert">
    {saveError}
  </p>
)}              {feedback && <p className="escape-inline-error">{feedback}</p>}
            </section>

            <aside className="escape-side-panel">
              <div className="escape-panel escape-summary-card">
                <span className="escape-kicker">MISSION SUMMARY</span>
                <h3>{activity.title || "Untitled mission"}</h3>
                <p>{activity.description || "Your activity description will appear here."}</p>
                <div className="escape-summary-stat"><span>Course</span><strong>{courseId || "Sample"}</strong></div>
                <div className="escape-summary-stat"><span>Levels</span><strong>{activity.levels.length}</strong></div>
                <div className="escape-summary-stat"><span>Time limit</span><strong>{activity.timeLimit} min</strong></div>
              </div>
              <div className="escape-tip-card">
                <span>✧</span><div><strong>Teacher tip</strong><p>Use a mix of question types and short hints to keep the mission challenging but achievable.</p></div>
              </div>
            </aside>
          </div>
        ) : (
          <section className="escape-game-layout">
            <div className="escape-game-main escape-panel">
              {isFinished ? (
                <div className="escape-complete">
                  <div className="escape-success-orbit"><span>✓</span></div>
                  <span className="escape-kicker">ALL CHALLENGES CLEARED</span>
                  <h2>Mission <span>Completed!</span></h2>
                  <p>You unlocked every level. Great work, explorer!</p>
                  <div className="escape-completion-stats">
                    <div><strong>{score}</strong><span>FINAL SCORE</span></div>
                    <div><strong>{Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, "0")}</strong><span>COMPLETION TIME</span></div>
                    <div><strong>{totalLevels}/{totalLevels}</strong><span>LEVELS CLEARED</span></div>
                  </div>
                  <button type="button" className="escape-primary-button" onClick={restartGame}>↻ Play Again</button>
                  <button type="button" className="escape-text-button" onClick={backToBuilder}>Back to editor</button>
                </div>
              ) : (
                <>
                  <div className="escape-game-heading">
                    <div><span className="escape-kicker">{courseId || "Sample"}</span><h2>{activity.title}</h2><p>{activity.description}</p></div>
                    <span className="escape-live-badge"><i /> PREVIEW</span>
                  </div>
                  <div className="escape-progress-row"><span>MISSION PROGRESS</span><strong>{completed.length} / {totalLevels} LEVELS</strong></div>
                  <div className="escape-progress-track"><div style={{ width: `${progress}%` }} /></div>
                  <div className="escape-level-map">
                    {activity.levels.map((level, index) => {
                      const done = completed.includes(level.id);
                      const locked = index > 0 && !completed.includes(activity.levels[index - 1].id);
                      return <button type="button" key={level.id} disabled={locked} onClick={() => { if (!locked && !done) { setCurrentLevel(index); setFeedback(""); setResponse(""); } }} className={`escape-map-level ${done ? "done" : ""} ${index === currentLevel ? "current" : ""} ${locked ? "locked" : ""}`}>
                        <span>{done ? "✓" : locked ? "🔒" : `0${index + 1}`}</span><small>{done ? "CLEARED" : locked ? "LOCKED" : `LEVEL ${index + 1}`}</small>
                      </button>;
                    })}
                  </div>
                  <article className="escape-question-card">
                    <div className="escape-question-top"><span>CHALLENGE {currentLevel + 1} / {totalLevels}</span><span>{activeLevel?.type === "multiple" ? "MULTIPLE CHOICE" : activeLevel?.type === "boolean" ? "TRUE OR FALSE" : "SHORT ANSWER"}</span></div>
                    <h3>{activeLevel?.question}</h3>
                    <form onSubmit={checkAnswer}>
                      {activeLevel?.type === "multiple" ? (
                        <div className="escape-answer-options">
                          {activeLevel.options.filter(Boolean).map((option) => <label key={option} className={`escape-answer-option ${response === option ? "selected" : ""}`}><input type="radio" name="escape-answer" value={option} checked={response === option} onChange={(e) => setResponse(e.target.value)} /><span>{option}</span></label>)}
                        </div>
                      ) : activeLevel?.type === "boolean" ? (
                        <div className="escape-answer-options escape-true-false">
                          {["True", "False"].map((option) => <label key={option} className={`escape-answer-option ${response === option ? "selected" : ""}`}><input type="radio" name="escape-answer" value={option} checked={response === option} onChange={(e) => setResponse(e.target.value)} /><span>{option}</span></label>)}
                        </div>
                      ) : <input className="escape-answer-input" value={response} onChange={(e) => setResponse(e.target.value)} placeholder="Type your answer here..." />}
                      <div className="escape-question-actions">
                        <button type="button" className="escape-hint-button" onClick={useHint}>✧ Reveal hint</button>
                        <button type="submit" className="escape-primary-button" disabled={!response.trim() || completed.includes(activeLevel?.id)}>Unlock Level <span>→</span></button>
                      </div>
                    </form>
                    {showHint && activeLevel?.hint && <div className="escape-hint-box">✧ Hint: {activeLevel.hint}</div>}
                    {feedback && <div className={`escape-feedback ${feedback.startsWith("Correct") ? "good" : "bad"}`}>{feedback}</div>}
                  </article>
                </>
              )}
            </div>
            {!isFinished && <aside className="escape-game-sidebar">
              <div className="escape-panel escape-timer-card"><span className="escape-kicker">TIME REMAINING</span><strong className={secondsLeft < 60 ? "urgent" : ""}>{formattedTime}</strong><p>Keep moving through the clues.</p></div>
              <div className="escape-panel escape-progress-card"><span className="escape-kicker">YOUR PROGRESS</span><strong>{progress}%</strong><div className="escape-progress-track"><div style={{ width: `${progress}%` }} /></div><p>{completed.length} of {totalLevels} levels completed</p></div>
              <div className="escape-panel escape-hints-card"><span className="escape-kicker">HINTS USED</span><strong>{hintUsed.length}</strong><p>Each hint reduces your final score by 10 points.</p></div>
              <button type="button" className="escape-secondary-button full" onClick={restartGame}>↻ Restart mission</button>
              <button type="button" className="escape-text-button" onClick={backToBuilder}>← Back to editor</button>
            </aside>}
          </section>
        )}
      </main>
    </div>
  );
}

export default EscapeRoom;
