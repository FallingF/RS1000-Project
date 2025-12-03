+   1 # AI-Powered Sleep Posture Monitoring System
+   2 
+   3 A real-time web-based sleep posture monitoring system that uses AI pose detection to classify sleep positions and alert for at-risk postures.
+   4 
+   5 ## Features
+   6 
+   7 - **Real-time Posture Detection**: Classifies sleep positions into:
+   8   - 🔵 Supine (lying on back)
+   9   - 🟢 Left Side Sleeping
+  10   - 🟡 Right Side Sleeping
+  11   - 🟠 Prone (lying on stomach)
+  12 
+  13 - **Alert System**: Optional alerts for at-risk postures (e.g., supine position for sleep apnea patients)
+  14 
+  15 - **Posture History**: Tracks and displays recent posture changes with timestamps and confidence scores
+  16 
+  17 - **Browser-based**: No installation required - runs entirely in the browser
+  18 
+  19 - **Privacy-focused**: All processing happens locally - no data sent to servers
+  20 
+  21 ## Technology Stack
+  22 
+  23 - **Frontend**: HTML5, CSS3, JavaScript
+  24 - **Pose Detection**: MediaPipe Pose (Google's ML solution)
+  25 - **Camera Access**: MediaPipe Camera Utils
+  26 
+  27 ## How It Works
+  28 
+  29 1. The system accesses your webcam to capture video feed
+  30 2. MediaPipe Pose extracts 33 body keypoints in real-time
+  31 3. Custom classification algorithm analyzes keypoint positions to determine sleep posture:
+  32    - **Shoulder width & depth**: Determines if facing camera (supine) or sideways
+  33    - **Body tilt angle**: Identifies left vs right side sleeping
+  34    - **Visibility score**: Detects prone position
+  35 4. Confidence scores are calculated based on keypoint reliability
+  36 5. Posture changes are logged when held for 2+ seconds
+  37 6. Alerts trigger when supine position is detected (if enabled)
+  38 
+  39 ## Deployment on GitHub Pages
+  40 
+  41 ### Quick Setup
+  42 
+  43 1. **Create a new GitHub repository**
+  44    - Go to https://github.com/new
+  45    - Name your repository (e.g., `sleep-posture-monitor`)
+  46    - Set to Public
+  47    - Click "Create repository"
+  48 
+  49 2. **Upload files**
+  50    - Upload these files to your repository:
+  51      - `index.html`
+  52      - `styles.css`
+  53      - `script.js`
+  54      - `README.md`
+  55 
+  56 3. **Enable GitHub Pages**
+  57    - Go to repository Settings → Pages
+  58    - Under "Source", select "Deploy from a branch"
+  59    - Select branch: `main` and folder: `/ (root)`
+  60    - Click Save
+  61 
+  62 4. **Access your site**
+  63    - Your site will be available at: `https://[your-username].github.io/[repository-name]/`
+  64    - Wait 2-3 minutes for initial deployment
+  65 
+  66 ### Alternative: Command Line Deploy
+  67 
+  68 ```bash
+  69 # Clone your empty repository
+  70 git clone https://github.com/[your-username]/[repository-name].git
+  71 cd [repository-name]
+  72 
+  73 # Add files
+  74 cp /path/to/index.html .
+  75 cp /path/to/styles.css .
+  76 cp /path/to/script.js .
+  77 cp /path/to/README.md .
+  78 
+  79 # Commit and push
+  80 git add .
+  81 git commit -m "Initial commit: Sleep Posture Monitoring System"
+  82 git push origin main
+  83 
+  84 # Enable GitHub Pages from repository settings
+  85 ```
+  86 
+  87 ## Usage Instructions
+  88 
+  89 1. **Open the website** in a modern browser (Chrome, Edge, or Firefox recommended)
+  90 
+  91 2. **Grant camera permissions** when prompted
+  92 
+  93 3. **Click "Start Monitoring"** to begin posture detection
+  94 
+  95 4. **Position yourself** so your upper body is visible to the camera
+  96    - Best results with good lighting
+  97    - Camera should capture shoulders and head clearly
+  98 
+  99 5. **Enable alerts** (optional) by clicking "Alert: OFF" button
+ 100    - Alerts will trigger for supine position (helpful for sleep apnea monitoring)
+ 101 
+ 102 6. **View real-time posture** and confidence scores
+ 103 
+ 104 7. **Check posture history** to see recent position changes
+ 105 
+ 106 8. **Click "Stop Monitoring"** when done
+ 107 
+ 108 ## Browser Compatibility
+ 109 
+ 110 - ✅ Chrome/Edge (v90+)
+ 111 - ✅ Firefox (v88+)
+ 112 - ✅ Safari (v14+)
+ 113 - ⚠️ Requires HTTPS or localhost (camera access restriction)
+ 114 
+ 115 ## Important Notes
+ 116 
+ 117 ⚠️ **Medical Disclaimer**: This is NOT a medical device. It is for educational and monitoring purposes only. Always consult healthcare professionals for medical advice regarding sleep disorders.
+ 118 
+ 119 ## Privacy
+ 120 
+ 121 - All processing happens locally in your browser
+ 122 - No video or data is transmitted to any server
+ 123 - No data storage or tracking
+ 124 - Camera feed is processed in real-time and not recorded
+ 125 
+ 126 ## Limitations
+ 127 
+ 128 - Requires visible upper body and face for accurate detection
+ 129 - Lighting conditions affect accuracy
+ 130 - Not suitable for complete darkness
+ 131 - Best used as a supplementary monitoring tool, not medical diagnosis
+ 132 
+ 133 ## Future Enhancements
+ 134 
+ 135 - Export posture history as CSV
+ 136 - Multi-night tracking with localStorage
+ 137 - Posture duration statistics
+ 138 - Mobile app version
+ 139 - Integration with actual ViTPose model for improved accuracy
+ 140 - Sleep session reports
+ 141 
+ 142 ## References
+ 143 
+ 144 - [MediaPipe Pose](https://google.github.io/mediapipe/solutions/pose.html)
+ 145 - [ViTPose Paper](https://arxiv.org/abs/2204.12484)
+ 146 - [ViTPose GitHub](https://github.com/ViTAE-Transformer/ViTPose)
+ 147 
+ 148 ## License
+ 149 
+ 150 MIT License - feel free to use and modify for your projects.
+ 151 
+ 152 ## Contributing
+ 153 
+ 154 Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.
+ 155 
+ 156 ---
+ 157 
+ 158 Built with ❤️ for better sleep health monitoring
