import React, { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";
import ClassroomHeader from "./ClassroomHeader";

// Path to your local audio file
const SPIN_SOUND_FILE = "spin.mp4";

const colors = [
  "#FF5733", "#33FF57", "#3357FF", "#F333FF", "#FF33A1",
  "#33FFF5", "#FF8C33", "#8C33FF", "#FFD700", "#FF4500",
  "#00CED1", "#ADFF2F",
];

export default function SpinWheel() {
  const [students, setStudents] = useState([]);
  const [angle, setAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  const intervalRef = useRef(null);
  const spinAudio = useRef(null);

  // Initialize Audio
  useEffect(() => {
    spinAudio.current = new Audio(SPIN_SOUND_FILE);
    return () => {
      if (spinAudio.current) {
        spinAudio.current.pause();
        spinAudio.current.currentTime = 0;
      }
    };
  }, []);

  const deg = students.length ? 360 / students.length : 0;

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        const names = rows
          .map((row) => row[0])
          .filter((n) => n && n.toString().trim() !== "");

        if (names.length > 0) {
          setStudents(names);
          setAngle(0);
          setWinner(null);
          setShowPopup(false);
        }
      } catch (error) {
        alert("Error reading file.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const startSpin = () => {
    if (isSpinning || students.length === 0) return;

    setIsSpinning(true);
    setWinner(null); // Reset winner while spinning
    setShowPopup(false); // Hide popup while spinning

    if (spinAudio.current) {
      spinAudio.current.currentTime = 0;
      spinAudio.current.loop = true; // Keep looping while it spins
      spinAudio.current.play().catch((e) => console.log("Audio failed:", e));
    }

    intervalRef.current = setInterval(() => {
      setAngle((prev) => prev + 15);
    }, 30);
  };

  const stopSpin = () => {
    if (!isSpinning) return;
    setIsSpinning(false);
    clearInterval(intervalRef.current);

    // Give it a random final landing position
    const extra = Math.floor(Math.random() * 360) + 1440;
    const finalAngle = angle + extra;
    setAngle(finalAngle);

    // Calculate who the winner is based on the final angle
    const normalized = finalAngle % 360;
    const actualPointerAngle = (360 - normalized + 270) % 360;
    const index = Math.floor(actualPointerAngle / deg) % students.length;

    setTimeout(() => {
      setWinner(students[index]);
      setShowPopup(true);

      // Stop the sound when the winner is shown
      if (spinAudio.current) {
        spinAudio.current.pause();
        spinAudio.current.currentTime = 0;
      }
    }, 3200); // Wait for the 3s transition to finish
  };

  return (
    <div className="app-container">
      <ClassroomHeader />
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.header}>🎡 Student Selection Wheel</h2>

          <div style={styles.mainLayout}>
            <div style={{ textAlign: "center" }}>
              <label style={styles.uploadBtn}>
                Upload Students (Excel)
                <input type="file" onChange={handleFileUpload} hidden />
              </label>

              <div
                style={{
                  ...styles.wheel,
                  background:
                    students.length > 0
                      ? `conic-gradient(${students.map((_, i) => `${colors[i % colors.length]} ${i * deg}deg ${(i + 1) * deg}deg`).join(",")})`
                      : "#dfe6e9",
                  transform: `rotate(${angle}deg)`,
                  transition: isSpinning
                    ? "none"
                    : "transform 3s cubic-bezier(0.15, 0, 0.15, 1)",
                }}
              >
                {students.map((name, i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.nameTag,
                      transform: `rotate(${i * deg + deg / 2}deg)`,
                    }}
                  >
                    <span style={{ fontSize: students.length > 15 ? "10px" : "12px" }}>
                      {name}
                    </span>
                  </div>
                ))}
                <div style={styles.centerDot} />
              </div>

              <div style={styles.buttonContainer}>
                <button onClick={startSpin} disabled={isSpinning} style={styles.spinBtn}>
                  SPIN
                </button>
                <button onClick={stopSpin} disabled={!isSpinning} style={styles.stopBtn}>
                  STOP
                </button>
              </div>
            </div>

            <div style={styles.listSection}>
              <h3 style={styles.listHeader}>Students List ({students.length})</h3>
              <div style={styles.studentGrid}>
                {students.map((s, i) => (
                  <div key={i} style={styles.studentItem}>{s}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showPopup && (
          <div style={styles.overlay} onClick={() => setShowPopup(false)}>
            <div style={styles.popup} onClick={(e) => e.stopPropagation()}>
              <div style={{ fontSize: "50px" }}>🏆</div>
              <h2 style={{ margin: "10px 0", color: "#6c5ce7" }}>{winner}</h2>
              <p style={{ fontSize: "18px", color: "#636e72" }}>Selected Student</p>
              <button onClick={() => setShowPopup(false)} style={styles.closeBtn}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    flex: 1,
    background: "linear-gradient(135deg, #6c5ce7, #e84393)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Segoe UI', sans-serif",
    padding: "20px",
  },
  card: {
    background: "#fff",
    padding: "40px",
    borderRadius: "30px",
    width: "100%",
    maxWidth: "950px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  header: { textAlign: "center", color: "#2d3436", marginBottom: "20px" },
  mainLayout: { display: "flex", gap: "40px", flexWrap: "wrap", justifyContent: "center" },
  uploadBtn: { display: "inline-block", padding: "10px 25px", background: "#2d3436", color: "#fff", borderRadius: "50px", cursor: "pointer", marginBottom: "30px", fontSize: "14px" },
  wheel: { width: "320px", height: "320px", borderRadius: "50%", margin: "auto", border: "8px solid #2d3436", position: "relative", overflow: "hidden", marginTop: "20px" },
  nameTag: { position: "absolute", top: "0", left: "50%", width: "50%", height: "50%", transformOrigin: "bottom left", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", paddingLeft: "40px", pointerEvents: "none", textShadow: "1px 1px 2px rgba(0,0,0,0.3)" },
  centerDot: { position: "absolute", width: "40px", height: "40px", background: "#fff", borderRadius: "50%", top: "50%", left: "50%", transform: "translate(-50%, -50%)", border: "4px solid #2d3436", zIndex: 10 },
  buttonContainer: { marginTop: "25px", display: "flex", gap: "10px", justifyContent: "center" },
  spinBtn: { padding: "12px 35px", background: "#6c5ce7", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" },
  stopBtn: { padding: "12px 35px", background: "#e84393", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" },
  listSection: { flex: 1, minWidth: "300px", background: "#f8f9fa", padding: "20px", borderRadius: "20px", maxHeight: "450px", overflowY: "auto" },
  listHeader: { borderBottom: "2px solid #eee", paddingBottom: "10px", color: "#000" },
  studentGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  studentItem: { background: "#fff", padding: "8px", borderRadius: "8px", textAlign: "center", fontSize: "13px", border: "1px solid #000", color: "#000" },
  overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.7)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
  popup: { background: "#fff", padding: "40px", borderRadius: "25px", textAlign: "center", minWidth: "320px", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" },
  closeBtn: { marginTop: "20px", padding: "8px 20px", background: "#eee", border: "none", borderRadius: "8px", cursor: "pointer" },

 
  
  uploadBtn: {
    display: "inline-block",
    padding: "10px 25px",
    background: "#2d3436",
    color: "#fff",
    borderRadius: "50px",
    cursor: "pointer",
    marginBottom: "30px",
    fontSize: "14px",
  },
  wheel: {
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    margin: "auto",
    border: "8px solid #2d3436",
    position: "relative",
    overflow: "hidden",
    marginTop: "20px",
  },
  nameTag: {
    position: "absolute",
    top: "0",
    left: "50%",
    width: "50%",
    height: "50%",
    transformOrigin: "bottom left",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontWeight: "bold",
    paddingLeft: "40px",
    pointerEvents: "none",
    textShadow: "1px 1px 2px rgba(0,0,0,0.3)",
  },
  centerDot: {
    position: "absolute",
    width: "40px",
    height: "40px",
    background: "#fff",
    borderRadius: "50%",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    border: "4px solid #2d3436",
    zIndex: 10,
  },
  buttonContainer: {
    marginTop: "25px",
    display: "flex",
    gap: "10px",
    justifyContent: "center",
  },
  spinBtn: {
    padding: "12px 35px",
    background: "#6c5ce7",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  stopBtn: {
    padding: "12px 35px",
    background: "#e84393",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  listSection: {
    flex: 1,
    minWidth: "300px",
    background: "#f8f9fa",
    padding: "20px",
    borderRadius: "20px",
    maxHeight: "450px",
    overflowY: "auto",
  },
  listHeader: {
    borderBottom: "2px solid #eee",
    paddingBottom: "10px",
    color: "#000",
  },
  studentGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  studentItem: {
    background: "#fff",
    padding: "8px",
    borderRadius: "8px",
    textAlign: "center",
    fontSize: "13px",
    border: "1px solid #000",
    color: "#000",
  },
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  popup: {
    background: "#fff",
    padding: "40px",
    borderRadius: "25px",
    textAlign: "center",
    minWidth: "320px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
  },
  closeBtn: {
    marginTop: "20px",
    padding: "8px 20px",
    background: "#eee",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
};