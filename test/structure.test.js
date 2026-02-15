/**
 * Test: Repository structure validation
 * Story: US-001
 */
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

test('README.md exists and has content', () => {
  const readmePath = path.join(rootDir, 'README.md');
  assert.ok(fs.existsSync(readmePath), 'README.md should exist');
  
  const content = fs.readFileSync(readmePath, 'utf-8');
  assert.ok(content.includes('OpenClaw Desktop'), 'README should contain project title');
  assert.ok(content.length > 100, 'README should have meaningful content');
});

test('.gitignore exists and includes required entries', () => {
  const gitignorePath = path.join(rootDir, '.gitignore');
  assert.ok(fs.existsSync(gitignorePath), '.gitignore should exist');
  
  const content = fs.readFileSync(gitignorePath, 'utf-8');
  const required = ['node_modules', 'dist', 'build', '.DS_Store', '*.log'];
  
  for (const entry of required) {
    assert.ok(
      content.includes(entry),
      `.gitignore should include ${entry}`
    );
  }
});

test('required folders exist', () => {
  const folders = ['src/main', 'src/renderer', 'assets'];
  
  for (const folder of folders) {
    const folderPath = path.join(rootDir, folder);
    assert.ok(
      fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory(),
      `${folder} should exist and be a directory`
    );
  }
});

test('.git directory exists', () => {
  const gitPath = path.join(rootDir, '.git');
  assert.ok(
    fs.existsSync(gitPath) && fs.statSync(gitPath).isDirectory(),
    '.git directory should exist'
  );
});
