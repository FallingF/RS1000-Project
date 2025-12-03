+   1 // Global variables
+   2 let camera = null;
+   3 let pose = null;
+   4 let isMonitoring = false;
+   5 let alertEnabled = false;
+   6 let currentPosture = 'Not Detected';
+   7 let postureHistory = [];
+   8 let lastPostureChangeTime = Date.now();
+   9 
+  10 // DOM elements
+  11 const webcamElement = document.getElementById('webcam');
+  12 const canvasElement = document.getElementById('output-canvas');
+  13 const canvasCtx = canvasElement.getContext('2d');
+  14 const startBtn = document.getElementById('start-btn');
+  15 const stopBtn = document.getElementById('stop-btn');
+  16 const alertToggleBtn = document.getElementById('alert-toggle');
+  17 const currentPostureEl = document.getElementById('current-posture');
+  18 const confidenceEl = document.getElementById('confidence');
+  19 const postureIconEl = document.getElementById('posture-icon');
+  20 const alertCard = document.getElementById('alert-card');
+  21 const historyLog = document.getElementById('history-log');
+  22 
+  23 // Posture icons
+  24 const postureIcons = {
+  25     'Supine': '🛌',
+  26     'Left Side': '🌙',
+  27     'Right Side': '🌙',
+  28     'Prone': '😴',
+  29     'Not Detected': '❓'
+  30 };
+  31 
+  32 // Initialize MediaPipe Pose
+  33 function initPose() {
+  34     pose = new Pose({
+  35         locateFile: (file) => {
+  36             return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
+  37         }
+  38     });
+  39 
+  40     pose.setOptions({
+  41         modelComplexity: 1,
+  42         smoothLandmarks: true,
+  43         enableSegmentation: false,
+  44         smoothSegmentation: false,
+  45         minDetectionConfidence: 0.5,
+  46         minTrackingConfidence: 0.5
+  47     });
+  48 
+  49     pose.onResults(onResults);
+  50 }
+  51 
+  52 // Process pose results
+  53 function onResults(results) {
+  54     if (!isMonitoring) return;
+  55 
+  56     // Clear canvas
+  57     canvasCtx.save();
+  58     canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
+  59     
+  60     // Draw the video frame
+  61     canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);
+  62 
+  63     if (results.poseLandmarks) {
+  64         // Draw pose landmarks
+  65         drawConnectors(canvasCtx, results.poseLandmarks, POSE_CONNECTIONS, {color: '#00FF00', lineWidth: 4});
+  66         drawLandmarks(canvasCtx, results.poseLandmarks, {color: '#FF0000', lineWidth: 2, radius: 6});
+  67 
+  68         // Classify posture
+  69         const posture = classifyPosture(results.poseLandmarks);
+  70         updatePostureDisplay(posture);
+  71     }
+  72 
+  73     canvasCtx.restore();
+  74 }
+  75 
+  76 // Classify sleep posture based on landmarks
+  77 function classifyPosture(landmarks) {
+  78     // Key landmarks
+  79     const leftShoulder = landmarks[11];
+  80     const rightShoulder = landmarks[12];
+  81     const leftHip = landmarks[23];
+  82     const rightHip = landmarks[24];
+  83     const nose = landmarks[0];
+  84     const leftEye = landmarks[2];
+  85     const rightEye = landmarks[5];
+  86 
+  87     // Calculate angles and positions
+  88     const shoulderMidpoint = {
+  89         x: (leftShoulder.x + rightShoulder.x) / 2,
+  90         y: (leftShoulder.y + rightShoulder.y) / 2,
+  91         z: (leftShoulder.z + rightShoulder.z) / 2
+  92     };
+  93 
+  94     const hipMidpoint = {
+  95         x: (leftHip.x + rightHip.x) / 2,
+  96         y: (leftHip.y + rightHip.y) / 2,
+  97         z: (leftHip.z + rightHip.z) / 2
+  98     };
+  99 
+ 100     // Calculate body rotation (shoulder width in camera view)
+ 101     const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
+ 102     const shoulderDepthDiff = Math.abs(leftShoulder.z - rightShoulder.z);
+ 103     
+ 104     // Calculate if person is facing camera or sideways
+ 105     const hipWidth = Math.abs(leftHip.x - rightHip.x);
+ 106     
+ 107     // Determine body orientation
+ 108     const bodyTilt = Math.atan2(
+ 109         rightShoulder.y - leftShoulder.y,
+ 110         rightShoulder.x - leftShoulder.x
+ 111     ) * 180 / Math.PI;
+ 112 
+ 113     // Calculate visibility score (higher when facing camera)
+ 114     const visibilityScore = shoulderWidth + hipWidth;
+ 115 
+ 116     // Posture classification logic
+ 117     let posture = 'Not Detected';
+ 118     let confidence = 0;
+ 119 
+ 120     // Supine (lying on back) - shoulders and hips visible, relatively flat
+ 121     if (visibilityScore > 0.15 && shoulderDepthDiff < 0.15) {
+ 122         posture = 'Supine';
+ 123         confidence = Math.min(95, 60 + visibilityScore * 100);
+ 124     }
+ 125     // Left side sleeping - right shoulder higher/more forward
+ 126     else if (shoulderDepthDiff > 0.08 && leftShoulder.z > rightShoulder.z) {
+ 127         posture = 'Left Side';
+ 128         confidence = Math.min(95, 50 + shoulderDepthDiff * 200);
+ 129     }
+ 130     // Right side sleeping - left shoulder higher/more forward
+ 131     else if (shoulderDepthDiff > 0.08 && rightShoulder.z > leftShoulder.z) {
+ 132         posture = 'Right Side';
+ 133         confidence = Math.min(95, 50 + shoulderDepthDiff * 200);
+ 134     }
+ 135     // Prone (lying on stomach) - face down, limited visibility
+ 136     else if (visibilityScore < 0.12 && nose.y > shoulderMidpoint.y) {
+ 137         posture = 'Prone';
+ 138         confidence = Math.min(95, 40 + (0.12 - visibilityScore) * 200);
+ 139     }
+ 140     // Check for side positions based on body tilt
+ 141     else if (Math.abs(bodyTilt) > 45 && Math.abs(bodyTilt) < 135) {
+ 142         if (bodyTilt > 0) {
+ 143             posture = 'Left Side';
+ 144         } else {
+ 145             posture = 'Right Side';
+ 146         }
+ 147         confidence = Math.min(90, 40 + Math.abs(bodyTilt) / 2);
+ 148     }
+ 149 
+ 150     return { posture, confidence: Math.round(confidence) };
+ 151 }
+ 152 
+ 153 // Update posture display
+ 154 function updatePostureDisplay(postureData) {
+ 155     const { posture, confidence } = postureData;
+ 156 
+ 157     // Update display
+ 158     currentPostureEl.textContent = posture;
+ 159     confidenceEl.textContent = `${confidence}%`;
+ 160     postureIconEl.textContent = postureIcons[posture] || '❓';
+ 161 
+ 162     // Update current posture if changed
+ 163     if (posture !== currentPosture && posture !== 'Not Detected') {
+ 164         const now = Date.now();
+ 165         // Only log if posture held for at least 2 seconds
+ 166         if (now - lastPostureChangeTime > 2000) {
+ 167             currentPosture = posture;
+ 168             addToHistory(posture, confidence);
+ 169             lastPostureChangeTime = now;
+ 170         }
+ 171     }
+ 172 
+ 173     // Check for alert conditions
+ 174     if (alertEnabled && posture === 'Supine' && confidence > 60) {
+ 175         showAlert(true);
+ 176     } else {
+ 177         showAlert(false);
+ 178     }
+ 179 }
+ 180 
+ 181 // Add posture to history
+ 182 function addToHistory(posture, confidence) {
+ 183     const timestamp = new Date().toLocaleTimeString();
+ 184     const entry = { timestamp, posture, confidence };
+ 185     postureHistory.unshift(entry);
+ 186 
+ 187     // Keep only last 10 entries
+ 188     if (postureHistory.length > 10) {
+ 189         postureHistory.pop();
+ 190     }
+ 191 
+ 192     updateHistoryDisplay();
+ 193 }
+ 194 
+ 195 // Update history display
+ 196 function updateHistoryDisplay() {
+ 197     if (postureHistory.length === 0) {
+ 198         historyLog.innerHTML = '<p class="no-data">No data yet. Start monitoring to see history.</p>';
+ 199         return;
+ 200     }
+ 201 
+ 202     historyLog.innerHTML = postureHistory.map(entry => `
+ 203         <div class="history-entry">
+ 204             <span class="timestamp">${entry.timestamp}</span>: 
+ 205             ${postureIcons[entry.posture]} ${entry.posture} 
+ 206             (${entry.confidence}% confidence)
+ 207         </div>
+ 208     `).join('');
+ 209 }
+ 210 
+ 211 // Show/hide alert
+ 212 function showAlert(show) {
+ 213     if (show) {
+ 214         alertCard.classList.add('show');
+ 215     } else {
+ 216         alertCard.classList.remove('show');
+ 217     }
+ 218 }
+ 219 
+ 220 // Start monitoring
+ 221 async function startMonitoring() {
+ 222     try {
+ 223         // Initialize pose if not already done
+ 224         if (!pose) {
+ 225             initPose();
+ 226         }
+ 227 
+ 228         // Setup camera
+ 229         if (!camera) {
+ 230             camera = new Camera(webcamElement, {
+ 231                 onFrame: async () => {
+ 232                     if (isMonitoring) {
+ 233                         await pose.send({image: webcamElement});
+ 234                     }
+ 235                 },
+ 236                 width: 1280,
+ 237                 height: 720
+ 238             });
+ 239         }
+ 240 
+ 241         await camera.start();
+ 242 
+ 243         // Set canvas size to match video
+ 244         canvasElement.width = webcamElement.videoWidth;
+ 245         canvasElement.height = webcamElement.videoHeight;
+ 246 
+ 247         isMonitoring = true;
+ 248         startBtn.disabled = true;
+ 249         stopBtn.disabled = false;
+ 250 
+ 251         console.log('Monitoring started');
+ 252     } catch (error) {
+ 253         console.error('Error starting monitoring:', error);
+ 254         alert('Error accessing camera. Please ensure camera permissions are granted.');
+ 255     }
+ 256 }
+ 257 
+ 258 // Stop monitoring
+ 259 function stopMonitoring() {
+ 260     isMonitoring = false;
+ 261     
+ 262     if (camera) {
+ 263         camera.stop();
+ 264     }
+ 265 
+ 266     startBtn.disabled = false;
+ 267     stopBtn.disabled = true;
+ 268 
+ 269     // Clear canvas
+ 270     canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
+ 271 
+ 272     console.log('Monitoring stopped');
+ 273 }
+ 274 
+ 275 // Toggle alert
+ 276 function toggleAlert() {
+ 277     alertEnabled = !alertEnabled;
+ 278     
+ 279     if (alertEnabled) {
+ 280         alertToggleBtn.textContent = 'Alert: ON';
+ 281         alertToggleBtn.classList.add('active');
+ 282     } else {
+ 283         alertToggleBtn.textContent = 'Alert: OFF';
+ 284         alertToggleBtn.classList.remove('active');
+ 285         showAlert(false);
+ 286     }
+ 287 }
+ 288 
+ 289 // Event listeners
+ 290 startBtn.addEventListener('click', startMonitoring);
+ 291 stopBtn.addEventListener('click', stopMonitoring);
+ 292 alertToggleBtn.addEventListener('click', toggleAlert);
+ 293 
+ 294 // Initialize on page load
+ 295 window.addEventListener('load', () => {
+ 296     console.log('Sleep Posture Monitor initialized');
+ 297 });
