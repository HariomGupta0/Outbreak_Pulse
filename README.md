# AI-Based Early Disease Outbreak Prediction System 

I have fully implemented the requested system tailored as a robust, visually-impressive resume project. The architecture mimics an enterprise-scale epidemic intelligence platform using a FastAPI backend and a React/Vite frontend.

## What was Accomplished

### Backend (Python / FastAPI)
- **Data Ingestion API**: Configured REST endpoints (`/reports`, `/clusters`, `/stats`) hooked up to a local SQLite database using SQLAlchemy.
- **Advanced NLP Processing**: Built an extraction algorithm using `TextBlob` to perform context polarity analysis. It extracts exact medical symptoms using Mock-NER, but validates them against negative text sentiment to rule out colloquial jokes/noise (e.g. "sick party").
- **Live WebSockets**: Upgraded the FastAPI backend to maintain persistent asynchronous WebSocket connections, instantly broadcasting new symptoms and dynamic system alerts to connected clients.
- **Geospatial Clustering Algorithm**: Implemented a distance-based clustering system that groups reported proxy coordinates within a ~50km radius and flags them as a single consolidated "Anomaly Cluster".
- **Mock Data Streaming**: Created a resilient data generation script that populates realistic mock reports in a continuous real-time loop.

### Frontend (React / Vite)
- **High-End UI/UX Design**: Engineered a dark mode, premium glassmorphism interface named "OutbreakPulse" combining `lucide-react` icons and modern typography.
- **Interactive Mapping**: Seamlessly integrated `react-leaflet` with CartoDB dark thematic map tiles. Map points are completely dynamic.
- **Live Intelligence Streams**:
  - Embedded statistical gauges summarizing the cumulative cases and critical hotspots.
  - Formatted a responsive side-panel displaying real-time incoming alerts sorted by assigned severity.
- **Dynamic Trend Charts**: Embedded a `recharts` Area Chart component that graphs the incoming frequency of disease reports in real-time.
- **Interactive Filtering**: Built a native UI dropdown to actively toggle map plots and statistic panels based on specific symptom queries.

## Verification Highlights

The system successfully aggregates data securely in SQLite and pushes it via WebSockets in a near-real-time graphical dashboard.  

![Dashboard Overview](./assets/dashboard_verification_1771581975648.png)

*The dashboard accurately highlighting 5 distinct hotspot zones mapped from automated intelligence signals.*

![Subagent Session](./assets/disease_outbreak_phase2_demo_1771583445847.webp)

## How to Test it Locally
The servers are currently running in the background of your system!
Navigate to **[http://localhost:5173/](http://localhost:5173/)** in your desktop browser to watch the dashboard live!
