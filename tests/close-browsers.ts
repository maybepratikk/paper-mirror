// After each test file: closes every Chrome it opened (tests/browser.ts) and
// didn't close, and takes its profile away. A worker gets no 'exit' event.
import { afterAll } from 'vitest';
import { closeBrowsers } from './browser';

afterAll(closeBrowsers);
