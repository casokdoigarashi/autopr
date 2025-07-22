#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const distPublicDir = path.join(rootDir, 'dist', 'public');
const distDir = path.join(rootDir, 'dist');

console.log('Copying files from dist/public to dist for deployment...');

// Function to copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Source directory ${src} does not exist`);
    return;
  }

  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

try {
  // Check if dist/public exists
  if (fs.existsSync(distPublicDir)) {
    // Copy all files from dist/public to dist
    const files = fs.readdirSync(distPublicDir, { withFileTypes: true });
    
    for (let file of files) {
      const srcPath = path.join(distPublicDir, file.name);
      const destPath = path.join(distDir, file.name);
      
      if (file.isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
        console.log(`Copied ${file.name}`);
      }
    }
    
    console.log('✅ Files successfully copied for deployment');
  } else {
    console.error('❌ dist/public directory not found. Make sure to run the build first.');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Error copying files:', error.message);
  process.exit(1);
}