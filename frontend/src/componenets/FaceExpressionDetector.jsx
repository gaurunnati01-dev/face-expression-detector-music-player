import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import axios from 'axios';

export default function FaceExpressionDetector({setSongs}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [expressions, setExpressions] = useState({});
  const [isDetecting, setIsDetecting] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Load face-api.js models
  const loadModels = async () => {
    const MODEL_URL = "/models"; // put all model files inside public/models
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]);
    setModelsLoaded(true);
    console.log("Models loaded successfully");
  };

  // Start webcam
  const startVideo = () => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      })
      .catch((err) => console.error("Error accessing webcam:", err));
  };

/*const detectExpressions = async () => {
  if (!videoRef.current || !modelsLoaded) return;

  const detections = await faceapi
    .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceExpressions();

  // Match canvas with video dimensions
  const canvas = canvasRef.current;
  const dims = faceapi.matchDimensions(canvas, videoRef.current, true);
  const resized = faceapi.resizeResults(detections, dims);

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw bounding boxes + expressions
  faceapi.draw.drawDetections(canvas, resized);
  faceapi.draw.drawFaceExpressions(canvas, resized);

  // If expressions are detected
  if (detections[0]?.expressions) {
    // Round probabilities into percentages
    const roundedExpressions = {};
    Object.entries(detections[0].expressions).forEach(([key, value]) => {
      roundedExpressions[key] = Math.round(value * 100);
    });

    setExpressions(roundedExpressions);

    // Find the dominant expression
    const dominantExpression = Object.entries(detections[0].expressions)
      .reduce((a, b) => (a[1] > b[1] ? a : b))[0];

    console.log("Dominant Expression:", dominantExpression);

    // API call with detected mood
    try {
      const response = await axios.get(
        `http://localhost:3000/songs?mood=${dominantExpression}`
      );
      console.log("Songs:", response.data);
      setSongs(response.data.songs);
    } catch (error) {
      console.error("Error fetching songs:", error);
    }
  }
};
*/

 // Detect face & expressions

const [lastExpression, setLastExpression] = useState(null);

const detectExpressions = async () => {
  if (!videoRef.current || !modelsLoaded) return;

  const detections = await faceapi
    .detectAllFaces(
      videoRef.current,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
    )
    .withFaceLandmarks()
    .withFaceExpressions();

  if (!detections.length) return;

  const canvas = canvasRef.current;
  const dims = faceapi.matchDimensions(canvas, videoRef.current, true);
  const resized = faceapi.resizeResults(detections, dims);

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  faceapi.draw.drawDetections(canvas, resized);
  faceapi.draw.drawFaceExpressions(canvas, resized);

  // update state
  const roundedExpressions = {};
  Object.entries(detections[0].expressions).forEach(([key, value]) => {
    roundedExpressions[key] = Math.round(value * 100);
  });
  setExpressions(roundedExpressions);

  // find dominant expression
  const dominantExpression = Object.entries(detections[0].expressions)
    .reduce((a, b) => (a[1] > b[1] ? a : b))[0];

  // ✅ only fetch when expression changes
  if (dominantExpression !== lastExpression) {
    console.log("New Expression Detected:", dominantExpression);
    setLastExpression(dominantExpression);

    try {
      const response = await axios.get(
        `http://localhost:3000/songs?mood=${dominantExpression}`
      );
      console.log("Songs:", response.data);
      setSongs(response.data.songs);
    } catch (error) {
      console.error("Error fetching songs:", error);
    }
  }
};




  // Start detection loop
  const startDetection = () => {
    if (!isDetecting) {
      setIsDetecting(true);
      const intervalId = setInterval(async () => {
        await detectExpressions();
      }, 1000);

      videoRef.current.intervalId = intervalId;
    }
  };

  // Stop detection loop
  const stopDetection = () => {
    setIsDetecting(false);
    if (videoRef.current?.intervalId) {
      clearInterval(videoRef.current.intervalId);
    }
  };

  useEffect(() => {
    loadModels();
    startVideo();
  }, []);

  return (
    <div className="flex flex-col items-center">
      {/* Webcam feed */}
      <div style={{ position: "relative" }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          width="640"
          height="480"
          style={{ borderRadius: "12px" }}
        />
        <canvas
          ref={canvasRef}
          width="640"
          height="480"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
          }}
        />
      </div>

      {/* Buttons */}
      <div className="mt-4 flex gap-4">
        <button
          onClick={startDetection}
          disabled={!modelsLoaded || isDetecting}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            backgroundColor: "#4CAF50",
            color: "white",
            cursor: modelsLoaded && !isDetecting ? "pointer" : "not-allowed",
          }}
        >
          Start Detection
        </button>

        <button
          onClick={stopDetection}
          disabled={!isDetecting}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            backgroundColor: "#f44336",
            color: "white",
            cursor: isDetecting ? "pointer" : "not-allowed",
          }}
        >
          Stop Detection
        </button>
      </div>

      {/* Expression Results */}
      <div className="mt-4 text-left">
        <h3 style={{ fontWeight: "bold" }}>Detected Expressions:</h3>
        {Object.keys(expressions).length > 0 ? (
          <ul>
            {Object.entries(expressions).map(([key, value]) => (
              <li key={key}>
                {key}: {value}%
              </li>
            ))}
          </ul>
        ) : (
          <p>No expressions detected yet.</p>
        )}
      </div>
    </div>
  );
}

