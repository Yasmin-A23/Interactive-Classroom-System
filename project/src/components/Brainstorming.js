import React, { useMemo, useRef, useState } from "react";
import ClassroomHeader from "./ClassroomHeader";
import "./brainstorming.css";

const STORAGE_KEY = "gradProject.brainstorming.frontendDemo";
const palette = ["purple", "blue", "pink", "cyan", "amber"];
const labels = { note: "Note", idea: "Idea", task: "Task", question: "Question", reminder: "Reminder" };
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const makeItem = (type, index) => ({ id: makeId(), type, title: `${labels[type]} ${index + 1}`, description: type === "idea" ? "Write your idea here…" : "Add details, context, or next steps…", color: palette[index % palette.length], x: 40 + (index % 3) * 250, y: 40 + Math.floor(index / 3) * 180, completed: false });

const loadItems = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
};

function Brainstorming() {
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const [items, setItems] = useState(loadItems);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState(null);

  const persist = (nextItems) => localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  const showMessage = (type, text) => { setMessage({ type, text }); window.setTimeout(() => setMessage(null), 2500); };

  const updateItem = (id, patch) => setItems((current) => {
    const next = current.map((item) => item.id === id ? { ...item, ...patch } : item);
    persist(next); return next;
  });

  const addItem = (type) => setItems((current) => {
    const item = makeItem(type, current.length);
    const next = [...current, item]; persist(next); setSelectedId(item.id); return next;
  });

  const deleteItem = (id) => setItems((current) => { const next = current.filter((item) => item.id !== id); persist(next); return next; });

  const clearBoard = () => {
    if (!items.length || !window.confirm("Clear all brainstorming items? This cannot be undone.")) return;
    setItems([]); setSelectedId(null); persist([]); showMessage("success", "Board cleared.");
  };

  const saveBoard = () => { persist(items); showMessage("success", "Board saved in this browser only."); };

  const onPointerDown = (event, item) => {
    if (event.target.closest("input, textarea, button")) return;
    const board = boardRef.current; if (!board) return;
    const rect = board.getBoundingClientRect();
    dragRef.current = { id: item.id, offsetX: event.clientX - rect.left - item.x, offsetY: event.clientY - rect.top - item.y };
    setSelectedId(item.id); event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current; const board = boardRef.current; if (!drag || !board) return;
    const rect = board.getBoundingClientRect();
    const nextX = Math.max(8, Math.min(rect.width - 230, event.clientX - rect.left - drag.offsetX));
    const nextY = Math.max(8, Math.min(rect.height - 160, event.clientY - rect.top - drag.offsetY));
    setItems((current) => current.map((item) => item.id === drag.id ? { ...item, x: nextX, y: nextY } : item));
  };

  const onPointerUp = () => { if (!dragRef.current) return; dragRef.current = null; setItems((current) => { persist(current); return current; }); };
  const selected = useMemo(() => items.find((item) => item.id === selectedId), [items, selectedId]);

  return <div className="app-container brainstorming-page">
    <ClassroomHeader />
    <main className="brainstorm-main">
      <div className="brainstorm-heading"><div><span className="brainstorm-kicker">CREATIVE WORKSPACE</span><h1>Brainstorming</h1><p>Capture ideas, questions, tasks, and reminders on one visual board.</p></div><div className="brainstorm-save-state"><span className="brainstorm-live-dot" /> Frontend demo <button onClick={saveBoard}>Save Board</button></div></div>
      {message && <div className={`brainstorm-alert ${message.type}`}>{message.text}</div>}

      <section className="brainstorm-shell">
        <aside className="brainstorm-sidebar">
          <div><span className="brainstorm-side-kicker">TOOLS</span><h2>Build your board</h2></div>
          <button onClick={() => addItem("note")}><span>▤</span><div><b>Add Note</b><small>Write a thought</small></div></button>
          <button onClick={() => addItem("idea")}><span>✦</span><div><b>Add Idea</b><small>Capture a concept</small></div></button>
          <button onClick={() => addItem("task")}><span>☑</span><div><b>Add Task</b><small>Track an action</small></div></button>
          <button onClick={() => addItem("question")}><span>?</span><div><b>Add Question</b><small>Keep curiosity visible</small></div></button>
          <button onClick={() => addItem("reminder")}><span>◷</span><div><b>Add Reminder</b><small>Remember something</small></div></button>
          <div className="brainstorm-sidebar-divider" />
          <button className="danger-tool" onClick={() => selected ? deleteItem(selected.id) : showMessage("error", "Select an item first to delete it.")}><span>⌫</span><div><b>Delete</b><small>Remove selected item</small></div></button>
          <button className="danger-tool" onClick={clearBoard}><span>□</span><div><b>Clear Board</b><small>Remove everything</small></div></button>
          <div className="brainstorm-tip"><strong>Tip</strong><p>Drag any card around the board to group related thoughts visually.</p></div>
        </aside>

        <div className="brainstorm-board-wrap">
          <div className="brainstorm-board-top"><span>{items.length} {items.length === 1 ? "item" : "items"}</span><span>Drag & arrange freely</span></div>
          <div className="brainstorm-board" ref={boardRef} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <div className="brainstorm-board-grid" />
            {!items.length ? <div className="brainstorm-board-empty"><div>✦</div><h3>Your board is ready</h3><p>Choose an item from the left to start your brainstorming session.</p></div> : items.map((item) => <article key={item.id} className={`brainstorm-item item-${item.color} ${selectedId === item.id ? "selected" : ""}`} style={{ left: item.x, top: item.y }} onPointerDown={(e) => onPointerDown(e, item)}>
              <div className="brainstorm-item-head"><span>{labels[item.type]}</span><div><button title="Change color" onClick={() => updateItem(item.id, { color: palette[(palette.indexOf(item.color) + 1) % palette.length] })}>●</button><button title="Delete" onClick={() => { deleteItem(item.id); setSelectedId(null); }}>×</button></div></div>
              <input value={item.title} onChange={(e) => updateItem(item.id, { title: e.target.value })} />
              <textarea value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} rows={4} />
              {item.type === "task" && <label className="brainstorm-task-check"><input type="checkbox" checked={item.completed} onChange={(e) => updateItem(item.id, { completed: e.target.checked })} /> Completed</label>}
            </article>)}
          </div>
        </div>
      </section>
    </main>
  </div>;
}

export default Brainstorming;
