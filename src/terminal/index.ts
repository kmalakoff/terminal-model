/**
 * Terminal module - Internal streaming terminal emulator for spawn-streaming
 * Provides ANSI parsing, line buffering, and configurable emission strategies
 */

export type { Cell, SgrAttributes } from './ansi/types.ts';
export { SgrComposer } from './sgr-composer.ts';
export { ImmediateStrategy } from './strategies/immediate-strategy.ts';
export type { EmitCallback, LineEmissionStrategy } from './strategies/line-emission-strategy.ts';
export { StatefulTimeoutStrategy } from './strategies/stateful-timeout-strategy.ts';
export { TimeoutStrategy } from './strategies/timeout-strategy.ts';
export type { TerminalState } from './streaming-terminal.ts';
export { default as StreamingTerminal } from './streaming-terminal.ts';
export { default as TerminalTransform } from './terminal-transform.ts';
