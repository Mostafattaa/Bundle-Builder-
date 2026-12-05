import { createApiServer } from './app.js';

// API_PORT, not PORT: vite.config.js reads the same variable to set up its proxy.
const port = Number(process.env.API_PORT) || 3001;

const server = createApiServer();

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use (is the app already running in another terminal?).`);
    console.error('Stop the other process, or pick another port, e.g. API_PORT=3005 npm run dev');
    process.exit(1);
  }
  throw error;
});

server.listen(port, () => {
  console.log(`Catalog API on http://localhost:${port}/api/catalog`);
});
