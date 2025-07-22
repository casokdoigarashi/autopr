# Deployment Guide

## Quick Deployment Steps

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Prepare for deployment:**
   ```bash
   node scripts/build-for-deployment.js
   ```

3. **Deploy using Replit's deploy button**

## What the deployment script does

The `scripts/build-for-deployment.js` script solves a configuration mismatch:
- Vite builds files to `dist/public/` directory
- Replit deployment expects files directly in `dist/` directory
- The script copies all files from `dist/public/` to `dist/` for proper deployment

## Troubleshooting

If you see the error:
```
Could not find index.html file in the deployment's public directory (dist)
```

This means the deployment preparation step was skipped. Simply run:
```bash
node scripts/build-for-deployment.js
```

Then try deploying again.