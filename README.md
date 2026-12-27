# VitaSyn frontend

The frontend is React 19 with TypeScript (`.tsx` components) and Vite. Build it with:

```powershell
npm install
npm run build
```

Set `VITE_API_URL` to the deployed Java API origin when building for production. Local development defaults to `http://localhost:8080`. Do not put database credentials, JWT signing keys, or AI/provider secrets in `VITE_*` variables; Vite embeds those values in the public browser bundle.

The backend is a Spring Boot / JDBC service. See [the backend setup guide](../backend/README.md) for local configuration, Neon PostgreSQL, Render deployment, and pgAdmin connection details.
