
import React, { useEffect, useRef, useState } from "react";
import "./FocusTimer.css";
import ClassroomHeader from "./ClassroomHeader";

const DURATIONS = [5, 10, 15, 25, 45];

function FocusTimer() {
  const [minutes, setMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState("off");
  const [volume, setVolume] = useState(35);
  const [completed, setCompleted] = useState(false);

  const audioRef = useRef(null);
  const tickAudioRef = useRef(null);

const playTick = () => {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  const ctx = tickAudioRef.current;
  if (!ctx || ctx.state !== "running") return;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 850;

  gain.gain.setValueAtTime(0.035, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + 0.045
  );

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.045);
};

///
useEffect(() => {
  if (!running || sound !== "tick") return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  const ctx = new AudioContextClass();
  tickAudioRef.current = ctx;

  ctx.resume().catch(console.error);

  const interval = setInterval(() => {
    playTick();
  }, 1000);

  return () => {
    clearInterval(interval);
    tickAudioRef.current = null;
    ctx.close();
  };
}, [running, sound]);


///

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          setRunning(false);
          setCompleted(true);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [running]);

  // Generate ambient sounds locally using Web Audio API.
  useEffect(() => {
    if (sound === "off" || sound === "tick") return;
    
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const buffer = ctx.createBuffer(
      1,
      ctx.sampleRate * 3,
      ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value =
      sound === "rain" ? 1700 :
      sound === "ocean" ? 450 : 7000;

    const gain = ctx.createGain();
    gain.gain.value = volume / 100 * 0.12;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start();

    audioRef.current = { ctx, source, gain };

    return () => {
      source.stop();
      ctx.close();
      audioRef.current = null;
    };
  }, [sound]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.gain.gain.value =
        volume / 100 * 0.12;
    }
  }, [volume]);

  const selectDuration = (value) => {
    setMinutes(value);
    setSecondsLeft(value * 60);
    setRunning(false);
    setCompleted(false);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
    setCompleted(false);
  };

  const formatTime = (value) => {
    const mins = Math.floor(value / 60);
    const secs = value % 60;

    return `${String(mins).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  };

  const progress =
    ((minutes * 60 - secondsLeft) / (minutes * 60)) * 100;

  return (
    <div className="focus-page">
      <ClassroomHeader />

      <main className="focus-main">
        <div className="focus-ambient focus-ambient-one" />
        <div className="focus-ambient focus-ambient-two" />

        <header className="focus-heading">
          <span className="focus-kicker">
            INTERACTIVE CLASSROOM TOOL
          </span>

          <h1>
            Classroom <span>Focus Timer.</span>
          </h1>

          <p>
            Give every classroom activity its own moment.
            Stay focused, manage time, and create a calm
            learning environment.
          </p>
        </header>

        <section className="focus-dashboard">
          <div className="focus-timer-panel">
            <div className="focus-panel-top">
              <span className="focus-panel-label">
                SESSION TIMER
              </span>

              <span className="focus-session-status">
                <i />
                {running ? "IN PROGRESS" :
                  completed ? "COMPLETED" : "READY"}
              </span>
            </div>

            <div className="focus-timer-ring">
              <svg viewBox="0 0 320 320">
                <defs>
                  <linearGradient
                    id="focusRingGradient"
                    x1="0%" y1="0%"
                    x2="100%" y2="100%"
                  >
                    <stop offset="0%" stopColor="#23e7ff" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>

                <circle
                  className="focus-ring-track"
                  cx="160" cy="160" r="135"
                />

                <circle
                  className="focus-ring-progress"
                  cx="160" cy="160" r="135"
                  style={{
                    strokeDasharray: 2 * Math.PI * 135,
                    strokeDashoffset:
                      (2 * Math.PI * 135) *
                      (1 - progress / 100)
                  }}
                />
              </svg>

              <div className="focus-timer-center">
                <span>TIME REMAINING</span>
                <strong>{formatTime(secondsLeft)}</strong>
                <small>
                  {completed ? "Session complete" :
                    running ? "Stay focused" :
                    "Ready when you are"}
                </small>
              </div>
            </div>

            <div className="focus-duration-label">
              SELECT DURATION
            </div>

            <div className="focus-durations">
              {DURATIONS.map((value) => (
                <button
                  key={value}
                  className={
                    minutes === value ? "selected" : ""
                  }
                  onClick={() => selectDuration(value)}
                >
                  {value} min
                </button>
              ))}
            </div>

            <div className="focus-controls">
              <button
                className="focus-start-btn"
                onClick={() => {
                  if (secondsLeft === 0) resetTimer();
                  else setRunning(!running);
                }}
              >
                {running ? "Ⅱ  Pause Session" :
                  completed ? "↻  Restart Session" :
                  "▶  Start Session"}
              </button>

              <button
                className="focus-reset-btn"
                onClick={resetTimer}
              >
                Reset
              </button>
            </div>

            {completed && (
              <div className="focus-complete-message">
                Session completed. Great work!
              </div>
            )}
          </div>

          <aside className="focus-side-panel">
            <div className="focus-side-card">
              <span className="focus-side-kicker">
                PERSONALIZE YOUR SESSION
              </span>

              <h2>Focus Atmosphere</h2>

              <p>
                Choose a subtle ambient sound to create
                a more comfortable learning space.
              </p>

              <div className="focus-sound-options">
                {[
            ["off", "Silence", "No background sound"],
            ["tick", "Tick-Tock Clock", "Classic clock ticking sound"],
            ["rain", "Soft Rain", "Gentle rain-like noise"],
            ["ocean", "Ocean", "Soft ocean-like ambience"],
            ["white", "White Noise", "Steady focus sound"]
                ].map(([id, title, desc]) => (
                  <button
                    key={id}
                    className={
                      sound === id ? "active" : ""
                    }
                    onClick={() => setSound(id)}
                  >
                    <span className="focus-sound-indicator" />
                    <span>
                      <strong>{title}</strong>
                      <small>{desc}</small>
                    </span>
                  </button>
                ))}
              </div>

              <div className="focus-volume-heading">
                <span>Sound Volume</span>
                <strong>{volume}%</strong>
              </div>

              <input
                className="focus-volume"
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) =>
                  setVolume(Number(e.target.value))
                }
              />
            </div>

            <div className="focus-tip-card">
              <span>CLASSROOM TIP</span>
              <h3>Make every minute count.</h3>
              <p>
                Try a 5-minute warm-up, a 15-minute
                activity, or a 25-minute focused
                learning session.
              </p>
            </div>
          </aside>
        </section>

        <div className="focus-footer-status">
          <span />
          CLASSIVE • FOCUSED LEARNING ENVIRONMENT
        </div>
      </main>
    </div>
  );
}

export default FocusTimer;
