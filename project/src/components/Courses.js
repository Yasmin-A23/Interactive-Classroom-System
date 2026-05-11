import React from 'react';
import { useNavigate } from 'react-router-dom';

const coursesData = [
  { id: 1, title: 'FullStack', teacher: 'Dr. Furat ', progress: 75, color: 'cyan' },
  { id: 2, title: 'Introduction To Programming', teacher: 'Dr. Furat ', progress: 60, color: 'magenta' },
  { id: 3, title: 'Computer Science', teacher: 'Dr. Furat ', progress: 85, color: 'green' },
  //{ id: 4, title: 'Advanced Web', teacher: 'Prof. David Williams', progress: 45, color: 'orange' },
  //{ id: 5, title: 'Advanced English writing', teacher: 'Dr. Amanda Thompson', progress: 90, color: 'purple' },
  //{ id: 6, title: 'System Adminstration', teacher: 'Prof. James Anderson', progress: 55, color: 'pink' },
];

function Courses() {
  const navigate = useNavigate();

  return (
    <div className="courses-page-bg student-bg">
      <div className="courses-header">
        <div className="header-info">
          <h1>My Courses</h1>
          <p>Start Your Interactive Classroom</p>
        </div>
        <button className="home-nav-btn" onClick={() => navigate('/')}>
          🏠 Home
        </button>
      </div>

      <div className="courses-grid">
        {coursesData.map((course) => (
          <div key={course.id} className="course-card-v2">
            {/* Top Colored Banner with Icon */}
            <div className={`course-banner btn-${course.color}`}>
              <span className="course-icon">📖</span>
            </div>
            
            <div className="course-card-content">
              <h3>{course.title}</h3>
              <p className="teacher-name">👤 {course.teacher}</p>
              
              <div className="progress-section">
                <div className="progress-text">
                  <span>🕒 Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <div className="progress-bar-bg">
                  <div 
                    className={`progress-bar-fill btn-${course.color}`} 
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
              </div>

              <button 
                className={`start-course-btn btn-${course.color}`}
                onClick={() => navigate('/classroom')}
              >
                ▶ Start Course
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Courses;