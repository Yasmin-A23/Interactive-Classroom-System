import React, { useRef , useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom'; // Remove BrowserRouter from here
import './App.css';
import ClassroomHeader from './components/ClassroomHeader';
import LectureScreen from './components/LectureScrean'; 
import LoginSelection from './components/LoginSelection';
import StudentLogin from './components/StudentLogin';
import TeacherLogin from './components/TeacherLogin';
import Courses from './components/Courses';
import CalendarPage from './components/Calender'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import SpinWheel from './components/SpinWheel';
import Profile from './components/Profile';


function App() {
  const lectureScreenRef = useRef();

  return (
    <div className="app-container">
      {/* BrowserRouter is removed from here because it's in index.js */}
      <Routes>
        <Route path="/" element={<LoginSelection />} />
        <Route path="/login/student" element={<StudentLogin />} />
        <Route path="/login/teacher" element={<TeacherLogin />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/wheel" element={<SpinWheel />} />
        <Route path="/profile" element={<Profile />} />



        <Route path="/classroom" element={
          <div className="classroom-wrapper">
            <ClassroomHeader />
            <ClassroomMainLayout lectureScreenRef={lectureScreenRef} />
          </div>
        } />

        <Route path="/classroom/calendar" element={
          <div className="classroom-wrapper">
            <ClassroomHeader />
            <CalendarPage /> 
          </div>
        } />
      </Routes>
    </div>
  );
}

function ClassroomMainLayout({ lectureScreenRef }) {
  const navigate = useNavigate(); 
  //rise hand :
   const [isHandRaised, setIsHandRaised] = useState(false);

   // State to track if question is asked
  const [showQuestion, setShowQuestion] = useState(false);

  const handleRaiseHand = () => {
    setIsHandRaised(true);

    setTimeout(() => setIsHandRaised(false), 3000);
  };
  
  const handleAskQuestion = () => {
    setShowQuestion(true);
    
    setTimeout(() => setShowQuestion(false), 4000);
  };

  const handleUploadClick = () => {
    if (lectureScreenRef.current) lectureScreenRef.current.triggerUpload();
  };

  return (
    <main className="main-layout fixed-height-layout">
      <aside className="side-column">
       {/* add handleRaiseHand using onClick to the raise hand button */}
        <button className="action-btn btn-cyan" onClick={handleRaiseHand}><span className="icon">✋</span><span className="label">Raise Hand</span></button>
        {/* add handleAskQuestion using onClick to the ask question button */}
        <button className="action-btn btn-green" onClick={handleAskQuestion}><span className="icon">❓</span><span className="label">Ask Question</span></button>
        <button className="action-btn btn-magenta"><span className="icon">💬</span><span className="label">Chat with Bot</span></button>
      </aside>

{/* Pass the isHandRaised and showQuestion state to LectureScreen so it can show the indicators */}
      <LectureScreen ref={lectureScreenRef} isHandRaised={isHandRaised} showQuestion={showQuestion} />

      
      <aside className="side-column">
        {/* Now navigate will work perfectly */}
        <button className="action-btn btn-orange" onClick={() => navigate('/calendar')}>
          <span className="icon">📅</span><span className="label">Calendar</span>
        </button>
        <button className="action-btn btn-purple" onClick={() => navigate('/wheel')}><span className="icon">👥</span><span className="label">Name Wheel</span></button>
        <button className="action-btn btn-pink" onClick={handleUploadClick}>
          <span className="icon">📤</span><span className="label">Upload</span>
        </button>
      </aside>
    </main>
  );
}

export default App;