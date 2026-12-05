import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./HomeLanding.css";

function HomeLanding() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;  // 0..1
      const y = (e.clientY - rect.top) / rect.height;  // 0..1

      const rotY = (x - 0.5) * 10; // left-right
      const rotX = (0.5 - y) * 8;  // up-down

      el.style.setProperty("--rx", `${rotX}deg`);
      el.style.setProperty("--ry", `${rotY}deg`);
    };

    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);
   // ✅ Scroll reveal (pop up + move)
  useEffect(() => { const container = containerRef.current?.closest(".home-landing"); if (!container) return; const items = container.querySelectorAll(".reveal"); const observer = new IntersectionObserver( (entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("reveal--active"); observer.unobserve(entry.target); } }); }, { threshold: 0.18, rootMargin: "0px 0px -60px 0px", } ); items.forEach((item) => observer.observe(item)); return () => observer.disconnect(); }, []);


  return (
    <div className="home-landing">
        {/* =========================
    FUTURISTIC NAVBAR
========================= */}
<header className="landing-navbar">
  <button className="landing-brand" onClick={() => navigate("/")}>
    <span className="brand-cap">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M5 24 32 11l27 13-27 13L5 24Z" />
        <path d="M16 31v12c8 7 24 7 32 0V31" />
        <path d="M55 27v15" />
      </svg>
    </span>

    <span className="classive-brand-name">
  CLASSIVE
</span>
  </button>

  <nav className="landing-nav-links">
    <button onClick={() => navigate("/")}>Home</button>
    <button onClick={() =>
      document.querySelector(".purpose-section")
        ?.scrollIntoView({ behavior: "smooth" })
    }>
      Features
    </button>
    <button onClick={() =>
      document.querySelector(".about-section")
        ?.scrollIntoView({ behavior: "smooth" })
    }>
      About
    </button>
    <button onClick={() =>
      document.querySelector(".site-footer")
        ?.scrollIntoView({ behavior: "smooth" })
    }>
      Contact
    </button>
  </nav>

  <button
    className="navbar-get-started"
    onClick={() => navigate("/login/teacher")}
  >
    Get Started
  </button>
</header>


{/* =========================
    NEW HERO
========================= */}
<main className="landing-hero">

  {/* background decorations */}
  <div className="hero-stars" aria-hidden="true"></div>
  <div className="hero-aurora hero-aurora-one" aria-hidden="true"></div>
  <div className="hero-aurora hero-aurora-two" aria-hidden="true"></div>

  {/* =========================
      ORBIT VISUAL
  ========================= */}
  <div
    className="learning-universe"
    ref={containerRef}
    aria-hidden="true"
  >

    <div className="orbit orbit-one"></div>
    <div className="orbit orbit-two"></div>
    <div className="orbit orbit-three"></div>

    <div className="orbit-particle particle-one"></div>
    <div className="orbit-particle particle-two"></div>
    <div className="orbit-particle particle-three"></div>
    <div className="orbit-particle particle-four"></div>


    {/* CENTRAL ENERGY SPHERE */}
    <div className="education-core">
      <div className="core-halo"></div>
      <div className="core-ring"></div>
      <div className="core-inner"></div>

      <div className="main-cap">
        <svg viewBox="0 0 240 190">
          <defs>
            <linearGradient
              id="capStroke"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#27e8ff" />
              <stop offset="48%" stopColor="#74a7ff" />
              <stop offset="100%" stopColor="#b43cff" />
            </linearGradient>

            <filter id="capGlow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g
            fill="rgba(8,18,60,.55)"
            stroke="url(#capStroke)"
            strokeWidth="5"
            strokeLinejoin="round"
            filter="url(#capGlow)"
          >
            <path d="M20 68 120 20l100 48-100 49L20 68Z" />

            <path
              d="M63 91v42c31 27 83 27 114 0V91"
              fill="rgba(10,28,75,.48)"
            />

            <path d="M220 69v65" fill="none" />
            <circle cx="220" cy="139" r="8" />

            <path
              d="M220 147c-10 9-13 21-12 30h24c1-9-2-21-12-30Z"
              fill="rgba(39,232,255,.35)"
            />
          </g>
        </svg>
      </div>
    </div>


    {/* LEARN */}
    <div className="orbit-item orbit-learn">
      <span className="orbit-label label-left">Learn</span>

      <div className="orbit-icon">
        <svg viewBox="0 0 48 48">
          <path d="M7 10c7-3 13-2 17 3v27c-4-5-10-6-17-3V10Z" />
          <path d="M41 10c-7-3-13-2-17 3v27c4-5 10-6 17-3V10Z" />
        </svg>
      </div>
    </div>


    {/* CONNECT */}
    <div className="orbit-item orbit-connect">
      <div className="orbit-icon purple-icon">
        <svg viewBox="0 0 48 48">
          <circle cx="24" cy="15" r="7" />
          <circle cx="10" cy="20" r="5" />
          <circle cx="38" cy="20" r="5" />

          <path d="M13 39v-4c0-7 5-11 11-11s11 4 11 11v4" />
          <path d="M2 36v-3c0-5 3-8 8-8" />
          <path d="M46 36v-3c0-5-3-8-8-8" />
        </svg>
      </div>

      <span className="orbit-label label-right">Connect</span>
    </div>


    {/* EXPLORE */}
    <div className="orbit-item orbit-explore">
      <span className="orbit-label label-left">Explore</span>

      <div className="orbit-icon">
        <svg viewBox="0 0 48 48">
          <path d="M16 30c-4-3-6-8-6-13a14 14 0 0 1 28 0c0 5-2 10-6 13-2 2-3 4-3 7H19c0-3-1-5-3-7Z" />
          <path d="M19 41h10" />
          <path d="M21 45h6" />
          <path d="M24 2v-5M8 8 4 4M40 8l4-4M5 22H0M48 22h-5" />
        </svg>
      </div>
    </div>


    {/* ORGANIZE */}
    <div className="orbit-item orbit-organize">
      <div className="orbit-icon purple-icon">
        <svg viewBox="0 0 48 48">
          <rect x="7" y="10" width="34" height="31" rx="4" />
          <path d="M7 18h34M16 5v10M32 5v10" />
          <path d="M14 24h5M24 24h5M34 24h2M14 31h5M24 31h5M34 31h2" />
        </svg>
      </div>

      <span className="orbit-label label-right">Organize</span>
    </div>


    {/* ENGAGE */}
    <div className="orbit-item orbit-engage">
      <span className="orbit-label label-left">Engage</span>

      <div className="orbit-icon purple-icon">
        <svg viewBox="0 0 48 48">
          <path d="M7 8h34v25H22l-10 8v-8H7V8Z" />
          <circle cx="17" cy="21" r="1.5" />
          <circle cx="24" cy="21" r="1.5" />
          <circle cx="31" cy="21" r="1.5" />
        </svg>
      </div>
    </div>


    {/* GROW */}
    <div className="orbit-item orbit-grow">
      <div className="orbit-icon">
        <svg viewBox="0 0 48 48">
          <path d="M7 40V29h7v11H7ZM20 40V20h7v20h-7ZM33 40V9h7v31h-7Z" />
        </svg>
      </div>

      <span className="orbit-label label-right">Grow</span>
    </div>

  </div>


  {/* =========================
      HERO TEXT
  ========================= */}
  <section className="hero-copy">

    <h1 className="landing-title">
  Interactive <span>Classroom</span>
</h1>

    <p className="landing-tagline">
      A Smarter Way to Learn Together
    </p>

    <div className="landing-actions">
      <button
        className="hero-get-started"
        onClick={() => navigate("/login/teacher")}
      >
        Teacher Login <span>→</span>
      </button>

      <button
        className="hero-learn-more"
        onClick={() =>
          document.querySelector(".purpose-section")
            ?.scrollIntoView({ behavior: "smooth" })
        }
      >
        Learn More
      </button>
    </div>

  </section>


  {/* bottom decorative waves */}
  <div className="hero-wave wave-one"></div>
  <div className="hero-wave wave-two"></div>
  <div className="hero-wave wave-three"></div>

  <div className="hero-mini-copy hero-mini-left">
    <span>EDUCATION TODAY</span>
    <span>A BRIGHTER TOMORROW</span>
  </div>

  <div className="hero-mini-copy hero-mini-right">
    <span>LEARN</span>
    <span>CONNECT</span>
    <span>CREATE</span>
    <span>BELONG</span>
  </div>

</main>
      



      {/* ✅ NEW: Vision / Mission / Values */}
      <section className="section-wrap purpose-section">
        <div className="container">
          <div className="section-header reveal">
            <span className="kicker">🌟 Our Purpose</span>
            <h2 className="section-title">Vision • Mission • Values</h2>
            <p className="section-subtitle">
              Clear direction for building a smarter, kinder, and more connected learning platform.
            </p>
          </div>

          <div className="cards cards-3">
            <article className="card reveal">
                 <div className="card-icon">👁️</div>
              <h3 className="card-title">Vision</h3>
              <p className="card-text">
                To empower students and educators with an intuitive, unified digital ecosystem that
                seamlessly blends real-time interactive learning with powerful academic management.
              </p>
            </article>

            <article className="card reveal">
                <div className="card-icon">🎯</div>
              <h3 className="card-title">Mission</h3>
              <p className="card-text">
                To streamline the educational experience by delivering smart classroom tools,
                personalized persistent scheduling, and seamless teacher-student collaboration within a
                modern, accessible interface.
              </p>
            </article>

            <article className="card reveal">
                <div className="card-icon">💎</div>
              <h3 className="card-title">Values</h3>
              <ul className="value-list">
                <li>
                  <span className="value-dot">✅</span>
                  <span>
                  <b>Accessibility:</b> Creating clean, user-friendly experiences for both students and faculty.
                  </span>
                </li>
                <li>
                  <span className="value-dot">🚀</span>
                  <span>
                  <b>Innovation:</b> Integrating dynamic tools—from live lecture indicators to interactive classroom features—to keep learning engaging.
                 </span>
                 </li>
                <li>
                  <span className="value-dot">🛡️</span>
                  <span>
                    </span>
                  
                  <b>Reliability:</b> Ensuring user data, schedules, and profiles remain synchronized and persistent across every session.
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* ✅ NEW: About Us */}
      <section className="section-wrap section-alt about-section">
        <div className="container">
          <div className="two-col">
            <div className="reveal">
              <span className="kicker">🏛️ About Us</span>
              <h2 className="section-title">About the Platform</h2>
              <p className="section-subtitle">
                 CLASSIVE
              </p>

              <p className="about-long">
                A modern digital learning space designed to make teaching more interactive,
  organized, and connected.
              </p>
            </div>

            <div className="stats" aria-label="Key highlights">
              <div className="stat reveal">
                <div className="stat-num">⚡</div>
                <div className="stat-label">Real-time interactive learning</div>
              </div>

              <div className="stat reveal">
                <div className="stat-num">📅</div>
                <div className="stat-label">Persistent scheduling</div>
              </div>

              <div className="stat reveal">
                <div className="stat-num">🤝</div>
                <div className="stat-label">Teacher–student collaboration</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ✅ NEW: Why Choose Us */}
      <section className="section-wrap">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-kicker">⭐ Why TO Choose Us</span>
            <h2 className="why-title">Built for clarity, speed, and <span>confidence.</span></h2>
            <p className="section-subtitle">
              Every feature is designed to make learning smoother for students and easier for educators.
            </p>
          </div>

          <div className="cards cards-2">
            <article className="card reveal">
              <h3 className="card-title">🧠 Smart Classroom Tools</h3>
              <p className="card-text">
                Classroom controls that help teachers manage lessons efficiently while keeping students engaged.
              </p>
            </article>

            <article className="card reveal">
              <h3 className="card-title">🔒 Persistent & Synchronized</h3>
              <p className="card-text">
                Your schedules, profiles, and learning progress stay consistent across sessions.
              </p>
            </article>

            <article className="card reveal">
              <h3 className="card-title">📡 Seamless Collaboration</h3>
              <p className="card-text">
                Smooth interaction between students and teachers—support where and when it’s needed.
              </p>
            </article>

            <article className="card reveal">
              <h3 className="card-title">🎯 Modern & Accessible UI</h3>
              <p className="card-text">
                A clean interface that’s easy to navigate for both faculty and students.
              </p>
            </article>
          </div>
        </div>


    
      </section>


      <footer className="site-footer reveal">
  <div className="footer-glow"></div>

  <div className="footer-container">

    {/* Brand */}
    <div className="footer-brand">
      <div className="footer-logo">
        <span className="footer-logo-icon">🎓</span>
        <span>Alternative Classroom</span>
      </div>

      <p>
        A smarter and more connected learning experience,
        designed to bring students and educators together.
      </p>
    </div>

    {/* Quick Links */}
    <div className="footer-column">
      <h4>Quick Links</h4>

      <a href="#home">Home</a>
      <a href="#about">About Us</a>
      <a href="#vision">Vision</a>
      <a href="#mission">Mission</a>
      <a href="#values">Values</a>
    </div>

    {/* Platform */}
    <div className="footer-column">
      <h4>Platform</h4>

      <a href="#features">Features</a>
      <a href="#classrooms">Classrooms</a>
      <a href="#support">Support</a>
      <a href="/login">Login</a>
    </div>

    {/* Connect */}
    <div className="footer-column footer-connect">
      <h4>Connect With Us</h4>

      <p>
        Have questions or suggestions?
        We'd love to hear from you.
      </p>

      <div className="footer-socials">
        <a href="#" aria-label="Email">✉</a>
        <a href="#" aria-label="Instagram">◎</a>
        <a href="#" aria-label="LinkedIn">in</a>
      </div>
    </div>

  </div>

  <div className="footer-bottom">
    <span>© 2026 Interactive Classroom</span>

    <span className="footer-made">
      Built for better learning 
    </span>
  </div>
</footer>

    </div>
  );
}

export default HomeLanding;