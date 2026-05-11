import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';

const LectureScreen = forwardRef(({ isHandRaised, showQuestion }, ref) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const fileInputRef = useRef(null);

  // This allows the App.js buttons to trigger the upload here
  useImperativeHandle(ref, () => ({
    triggerUpload() {
      fileInputRef.current.click();
    }
  }));

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      const fileObjectURL = URL.createObjectURL(file);
      setPdfUrl(fileObjectURL);
    } else {
      alert("Please select a valid PDF file.");
    }
  };

  return (
    <div className="center-screen-container">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="application/pdf"
        style={{ display: 'none' }}
      />

      {/* Merged into one screen-frame div */}
      <div className="screen-frame" style={{ position: "relative" }}>
        
        {/* Indicators inside the frame */}
        {isHandRaised && (
          <div className="raised-hand-indicator">✋</div>
        )}
        
        {showQuestion && (
          <div className="question-indicator">❓ I have a question!</div>
        )}

        {/* PDF Viewer or Placeholder */}
        {pdfUrl ? (
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            title="Lecture Viewer"
            style={{ border: 'none' }}
          />
        ) : (
          <div className="screen-content">
            <div className="logo-icon">📖</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800' }}>
              Interactive Learning Space
            </h1>
            <p style={{ color: '#64748B', marginTop: '10px', fontSize: '1.1rem' }}>
              Select a tool from the side buttons to begin your learning experience
            </p>
          </div>
        )}
      </div> 
    </div>
  );
});

export default LectureScreen;