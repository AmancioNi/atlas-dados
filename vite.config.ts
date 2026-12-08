/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

const PORTA = 8765;

export default defineConfig({
  // No GitHub Pages, o site fica em /<repositório>/ (o workflow passa BASE).
  base: process.env['BASE'] ?? '/',
  server: { port: PORTA, strictPort: true },
  preview: { port: PORTA, strictPort: true },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
