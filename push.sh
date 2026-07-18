#!/bin/bash
set -e
cd "e:/Web front-end/AI/AI-Craper-Plus-V3"
git add -A
git status --short
git commit -m "chore: prepare for production deploy (Render + Vercel)"
git push origin main
