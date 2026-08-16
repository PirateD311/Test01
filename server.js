import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createApp } from './src/app.js';
import { TaskStore } from './src/store.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '0.0.0.0';
const DATA_FILE = process.env.DATA_FILE ?? join(__dirname, 'data', 'tasks.json');

const store = new TaskStore({ filePath: DATA_FILE });
const app = createApp({ store });

app.listen(PORT, HOST, () => {
  console.log(`Test01 Task Board running at http://${HOST}:${PORT}`);
});
