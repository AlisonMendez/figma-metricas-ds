# figma-metricas-ds

Dockerized Figma Library Analyzer (Next.js frontend + Express backend)
- Simple dashboard UI (Next.js) to run Figma analysis and show detached instances.
- Backend includes original Figma analysis logic adapted to Express.

## Quick start (local, Docker)

Requirements:
- Docker & Docker Compose installed (macOS)
- Figma Personal Access Token (do NOT commit it)

1. Extract and enter the folder
   ```bash
   cd figma-metricas-ds
   ```

2. Build and run:
   ```bash
   docker-compose up --build
   ```

3. Open:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:4000

4. Use the web UI: provide your Figma token and fileKey or teamId and click "Analyze".

## Notes
- Tokens should be provided in the UI and are sent to the backend only for the request lifetime.
- For production, secure token handling and add rate-limit/retry logic.
