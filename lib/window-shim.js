// The report engine files in /js are browser scripts that write to `window`. On the server, window is globalThis.
globalThis.window = globalThis;
