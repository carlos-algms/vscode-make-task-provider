import { AnalyticsReporter, Attributes } from 'vscode-extension-analytics';

import { APP_NAME, APP_VERSION } from '../shared/constants';
import getOutputChannel from '../shared/getOutputChannel';

import VsCodeAnalyticsClient, { AnalyticsEvent, AnalyticsException } from './VsCodeAnalyticsClient';

export type Primitive = string | number | null | undefined;

export interface PrimitiveHash {
  [key: string]: Primitive | Primitive[] | PrimitiveHash | PrimitiveHash[];
}

export type StandardAttributes = Attributes & {
  action: string;
  category?: string; // TODO investigate create an enum to avoid Typos
  label?: string;
  value?: Primitive | Primitive[] | PrimitiveHash | PrimitiveHash[];
};

let tracker: AnalyticsReporter | null = null;

const createReporter = (extensionId: string, extensionVersion: string): AnalyticsReporter => {
  const client = new VsCodeAnalyticsClient(extensionId, extensionVersion);

  return new AnalyticsReporter(extensionId, extensionVersion, client, {
    configId: 'make-task-provider.telemetry',
    configEnabledId: 'enableTelemetry',
  });
};

export function getTracker(): AnalyticsReporter {
  if (!tracker) {
    tracker = createReporter(APP_NAME, APP_VERSION);
  }

  return tracker;
}

export function trackEvent(attributes: StandardAttributes): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    getOutputChannel().appendLine(
      `Not tracking event in development: ${JSON.stringify(attributes, null, 2)}`,
    );
    return;
  }

  getTracker().sendEvent(new AnalyticsEvent(attributes.action, attributes));
}

export function trackException(error: Error, attributes: StandardAttributes): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    getOutputChannel().appendLine(
      `Not tracking Exception in development: ${JSON.stringify(attributes, null, 2)}`,
    );
    return;
  }

  getTracker().sendException(new AnalyticsException(error, attributes));
}

const SLOW_EXECUTION_THRESHOLD_MS = 500;
const TIMING_SAMPLE_RATE = 0.01;

/**
 * Awaits for a callback execution and tracks slow or sampled execution durations
 * @returns the callback return value
 */
export async function trackExecutionTime<T>(
  cb: () => T | Promise<T>,
  { category, label }: { category?: string; label: string },
): Promise<T> {
  const start = Date.now();
  const result = await cb();
  const duration = Date.now() - start;

  if (duration > SLOW_EXECUTION_THRESHOLD_MS || Math.random() < TIMING_SAMPLE_RATE) {
    trackEvent({
      action: 'Timing',
      category,
      label,
      value: duration,
    });
  }

  return result;
}
