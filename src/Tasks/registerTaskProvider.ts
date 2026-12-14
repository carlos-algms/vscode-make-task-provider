import vscode from 'vscode';

import { TYPE } from '../shared/constants';
import DisposeManager from '../shared/DisposeManager';

import { MakefileTaskProvider } from './MakefileTaskProvider';

export class TaskProviderRegistration extends DisposeManager {
  readonly taskProvider?: MakefileTaskProvider;

  constructor() {
    super();

    if (vscode.workspace.workspaceFolders) {
      this.taskProvider = new MakefileTaskProvider();

      this.disposables.push(vscode.tasks.registerTaskProvider(TYPE, this.taskProvider));
    }
  }
}
