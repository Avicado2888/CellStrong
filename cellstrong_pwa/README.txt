CELLSTRONG — INSTALLABLE WORKOUT PWA
Files: index.html, style.css, app.js, manifest.webmanifest, sw.js, icon-192.png, icon-512.png.

IMPORTANT
- Host this folder on an HTTPS static host. The iPhone Home Screen install flow does not work reliably from a local file.
- For iPhone: open the HTTPS site in Safari -> Share -> Add to Home Screen -> turn on "Open as Web App" if shown -> Add.
- Camera permission requires HTTPS and Safari support. The experimental push-up counter is approximate and may miss or add reps. Do not rely on it to judge form.
- Apple Health / HealthKit cannot be connected by this website. That requires a native iOS app with HealthKit capability and user permission.
- Workout plan is exactly 15 minutes: 2-minute warm-up, two timed circuits, a short finisher, and cool-down. Voice instructions can be toggled. Adjust or skip movements, use easier variations, and stop if something hurts or you feel unwell.
- MediaPipe pose tracking is loaded from a CDN and therefore needs internet access for the camera feature.
