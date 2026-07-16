import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { runAllCrawlers } from '../services/crawlerService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-craper-plus-v3';

console.log('Connecting to MongoDB...');
await mongoose.connect(uri);
console.log('Connected. Starting crawl...');

const results = await runAllCrawlers();
console.log('Done:', JSON.stringify(results, null, 2));

await mongoose.disconnect();
console.log('Disconnected.');
