import { runTests } from '@vscode/test-electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

async function main() {
  let testRoot: string | undefined;

  try {
    // The folder containing the Extension Manifest package.json
    // Passed to `--extensionDevelopmentPath`
    const extensionDevelopmentPath = path.resolve(__dirname, '../../');

    // The path to test runner
    // Passed to --extensionTestsPath
    const extensionTestsPath = path.resolve(__dirname, './suite/index');

    const [, , workspace] = process.argv;
    // Keep the prefix short: VS Code IPC socket paths must stay under 103 chars on macOS.
    // A unique root per run prevents concurrent runs from sharing a VS Code profile.
    testRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vsc-'));
    const userDataDir = path.join(testRoot, 'user-data');
    const extensionsDir = path.join(testRoot, 'extensions');

    // Download VS Code, unzip it and run the integration test
    await runTests({
      version: 'insiders',
      extensionDevelopmentPath,
      extensionTestsPath,
      launchArgs: [
        `--user-data-dir=${userDataDir}`,
        `--extensions-dir=${extensionsDir}`,
        workspace,
      ],
    });
  } catch (err) {
    console.error('Failed to run tests', (<Error>err).message);
    process.exitCode = 1;
  } finally {
    if (testRoot) {
      fs.rmSync(testRoot, { recursive: true, force: true });
    }
  }
}

main();
