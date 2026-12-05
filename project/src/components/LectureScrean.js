import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  useEffect
} from "react";

const LectureScreen = forwardRef(
  ({ isHandRaised, showQuestion }, ref) => {

    const [pdfUrl, setPdfUrl] = useState(null);
    const [fileName, setFileName] = useState("");

    const fileInputRef = useRef(null);

    /* Allows App.js to open file picker */
    useImperativeHandle(ref, () => ({
      triggerUpload() {
        fileInputRef.current?.click();
      }
    }));


    /* Clean old PDF URL from memory */
    useEffect(() => {
      return () => {
        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl);
        }
      };
    }, [pdfUrl]);


    const handleFileChange = (event) => {
      
const file = event.target.files[0];

event.target.value = "";

if (!file) return;

      if (file.type === "application/pdf") {

        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl);
        }

        const fileObjectURL =
          URL.createObjectURL(file);

        setPdfUrl(fileObjectURL);
        setFileName(file.name);

      } else {

        alert("Please select a valid PDF file.");

      }
    };


    return (

      <div className="lecture-screen-container">

        {/* Hidden PDF input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/pdf"
          style={{ display: "none" }}
        />


        {/* Decorative glow behind screen */}
        <div className="lecture-screen-glow"></div>


        {/* =========================
            MAIN SCREEN
        ========================= */}

        <div
          className={`lecture-screen-frame ${
            pdfUrl ? "lecture-has-pdf" : ""
          }`}
        >


          {/* =========================
              TOP BAR
          ========================= */}

          <div className="lecture-screen-topbar">

            <div className="lecture-topbar-left">

              <div className="lecture-live-dot"></div>

              <div className="lecture-session-info">

                <span>INTERACTIVE SESSION</span>

                <strong>
                  {pdfUrl
                    ? fileName
                    : "Lecture Workspace"}
                </strong>

              </div>

            </div>

            <div className="lecture-topbar-right">

  {pdfUrl && (
    <button
      type="button"
      className="lecture-replace-btn"
      onClick={() => fileInputRef.current?.click()}
    >
      ↻ Replace Lecture
    </button>
  )}

  <span className="lecture-status">
    LIVE
  </span>



              <div className="lecture-window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

            </div>

          </div>


          {/* =========================
              NOTIFICATIONS
          ========================= */}

          {isHandRaised && (

            <div className="lecture-hand-notification">

              <div className="lecture-notification-symbol">
                !
              </div>

              <div>
                <span>STUDENT ACTIVITY</span>
                <strong>Hand Raised</strong>
              </div>

            </div>

          )}


          {showQuestion && (

            <div className="lecture-question-notification">

              <div className="question-notification-dot">
              </div>

              <div>
                <span>STUDENT QUESTION</span>
                <strong>
                  A student has a question
                </strong>
              </div>

            </div>

          )}


          {/* =========================
              PDF / EMPTY STATE
          ========================= */}

          <div className="lecture-display-area">

            {pdfUrl ? (

              <iframe
                src={pdfUrl}
                title="Lecture Viewer"
                className="lecture-pdf-viewer"
              />

            ) : (

              <div className="lecture-empty-state">


                {/* Ambient decorations */}

                <div className="lecture-orbit orbit-one">
                </div>

                <div className="lecture-orbit orbit-two">
                </div>


                {/* Premium document symbol */}

                <div className="lecture-document-visual">

                  <div className="document-glow">
                  </div>

                  <div className="document-card">

                    <div className="document-top-line">
                      <span></span>
                      <small>LECTURE</small>
                    </div>

                    <div className="document-code">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>

                    <div className="document-lines">
                      <i></i>
                      <i></i>
                      <i></i>
                    </div>

                  </div>

                </div>


                {/* Text */}

                <span className="lecture-empty-kicker">
                  DIGITAL CLASSROOM
                </span>


                <h1>
                  Your lecture,
                  <br />

                  <span>
                    reimagined.
                  </span>
                </h1>


                <p>
                  Upload your lecture material and transform
                  this space into an interactive learning
                  experience.
                </p>


                {/* upload button */}

                <button
                  className="lecture-upload-main"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                >
                  <span>
                    Upload Lecture
                  </span>

                  <span className="lecture-upload-arrow">
                    →
                  </span>
                </button>


                <div className="lecture-file-support">
                  PDF FORMAT
                  <span></span>
                  READY FOR PRESENTATION
                </div>


              </div>

            )}

          </div>


          {/* =========================
              BOTTOM STATUS BAR
          ========================= */}

          <div className="lecture-bottom-bar">

            <div>
              <span className="lecture-bottom-dot">
              </span>

              <span>
                CLASSROOM SYSTEM ONLINE
              </span>
            </div>


            <div>
              {pdfUrl
                ? "DOCUMENT ACTIVE"
                : "WAITING FOR LECTURE"}
            </div>

          </div>

        </div>

      </div>

    );

  }
);

export default LectureScreen;