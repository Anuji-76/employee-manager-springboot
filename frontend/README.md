# Employee Manager React frontend

## Run in 5 steps
1. Install Node.js LTS if it is not installed: https://nodejs.org/
2. Open this folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install` and wait for it to finish.
5. Run `npm run dev` and open the URL Vite prints (usually http://localhost:5173).

## Important: student number in every browser screenshot
Open `index.html` and replace `REPLACE_WITH_STUDENT_NUMBER` with your actual student number. Save, then refresh the browser. Verify the browser tab title before taking each screenshot.

## What works immediately
The app has a list, search, add, update, delete, React Router routes, reusable components, state/hooks, forms, Axios service methods and Bootstrap styling. It uses localStorage demo data by default, so you can run it even if the Spring Boot backend is incomplete. Add/update/delete will persist in the same browser.

## Connect to Spring Boot later
The service is already structured for REST endpoints at `/api/employees` (GET all, GET one by ID, POST, PUT by ID, DELETE by ID). Copy `.env.example` to `.env`, uncomment/set `VITE_USE_LOCAL_DATA=false` and `VITE_API_URL=http://localhost:8080/api/employees`, then restart Vite. Your Spring Boot app must expose these endpoints and enable CORS for `http://localhost:5173`. The supplied Spring Boot project may not yet expose this REST API; use local demo mode for the practical screenshots if needed.

## Screenshots to capture
Capture the actual browser output (not only code): (1) employee list, (2) search results, (3) add employee form, (4) after adding, (5) update form, (6) after updating, (7) delete confirmation/list after deletion. For lesson-specific examples, run each example from your lesson PDFs and capture its output too. Keep the student number visible in the tab title.
