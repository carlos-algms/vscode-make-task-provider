import vscode from 'vscode';

import { COMMANDS } from '../shared/config';
import DisposeManager from '../shared/DisposeManager';
import { createMakefileTask } from '../Tasks/createMakefileTask';
import { invalidateTaskCaches } from '../Tasks/taskCaches';
import { trackException } from '../telemetry/tracking';

import { runFromCommandPicker } from './runFromCommandPicker';

export default class CommandsRegistration extends DisposeManager {
  private refreshEventEmitter = new vscode.EventEmitter();

  /**
   * Event triggered every time the user triggers a refresh command
   */
  readonly onRunRefresh = this.refreshEventEmitter.event;

  constructor() {
    super();

    this.disposables.push(
      this.refreshEventEmitter,
      vscode.commands.registerCommand(COMMANDS.runTarget, this.handleRunTarget),
      vscode.commands.registerCommand(COMMANDS.refresh, this.handleRefresh),
      vscode.commands.registerCommand(COMMANDS.executeTarget, this.handleExecuteTarget),
    );
  }

  handleRunTarget = (): void => {
    runFromCommandPicker().catch((error) => {
      trackException(error, {
        action: 'Run Command',
        category: 'Global',
        label: 'runTarget',
      });
    });
  };

  handleRefresh = (): void => {
    invalidateTaskCaches();
    this.refreshEventEmitter.fire(null);
  };

  handleExecuteTarget = async (targetName: string, makefileUri: vscode.Uri): Promise<void> => {
    try {
      const scope = vscode.workspace.getWorkspaceFolder(makefileUri);
      if (!scope) {
        return;
      }

      const task = createMakefileTask(targetName, scope, makefileUri);
      task.group = vscode.TaskGroup.Rebuild;
      await vscode.tasks.executeTask(task);
    } catch (error) {
      trackException(error, {
        action: 'Run Command',
        category: 'Global',
        label: 'executeTarget',
      });
    }
  };
}
