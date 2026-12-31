import path from 'path';
import vscode from 'vscode';

import { getExtraArguments, getMakeExecutablePath } from '../shared/config';
import { TYPE } from '../shared/constants';
import { getFileRelativePath } from '../shared/workspaceFiles';

import { MakefileTask, MakefileTaskDefinition } from './MakefileTask';
import { getTaskGroupGuess } from './taskGroup';

type PossibleDefinition = MakefileTaskDefinition | string;

/**
 * When the definition is coming from `resolveTask`, it is required to return it immutable.
 */
function getDefinition(
  nameOrDefinition: PossibleDefinition,
  makefilePath: string,
  folderPath: string,
): MakefileTaskDefinition {
  if (typeof nameOrDefinition === 'string') {
    return {
      type: TYPE,
      targetName: nameOrDefinition,
      makeFileRelativePath: getFileRelativePath(makefilePath, folderPath),
    };
  }

  return nameOrDefinition;
}

/**
 * This function will be called when:
 * 1. A task is defined in tasks.json and requires a execution definition
 * 2. While parsing a Makefile and only the name of the target is available
 */
export function createMakefileTask(
  nameOrDefinition: PossibleDefinition,
  folder: vscode.WorkspaceFolder,
  makefileUri: vscode.Uri,
): MakefileTask {
  const definition = getDefinition(nameOrDefinition, makefileUri.fsPath, folder.uri.fsPath);
  const { targetName, makeFileRelativePath, args = [] } = definition;

  const cwd = path.dirname(makefileUri.fsPath);
  // TODO: check performance degradation here
  const makeBin = getMakeExecutablePath(folder);
  const extraArguments = getExtraArguments(folder);
  const uniqueArgs = Array.from(new Set([...extraArguments, ...args]));

  // VS Code can override cwd after the provider creates the task. Let a bare
  // filename follow cwd, but pass an explicit path literally, without shell quoting.
  const isBareFilename = path.basename(makeFileRelativePath) === makeFileRelativePath;
  const makefile = isBareFilename ? makeFileRelativePath : makefileUri.fsPath;
  const makeArgs = ['-f', makefile, ...uniqueArgs, targetName];
  const execution = isBareFilename
    ? new vscode.ShellExecution(makeBin, makeArgs, { cwd })
    : new vscode.ProcessExecution(makeBin, makeArgs, { cwd });

  const task = <MakefileTask>new vscode.Task(definition, folder, targetName, TYPE, execution, []);

  task.group = getTaskGroupGuess(targetName);
  task.detail = `./${makeFileRelativePath}`;

  return task;
}
