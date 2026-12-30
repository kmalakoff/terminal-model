// Export terminal emulation API

// Export types
export type { AnsiSequence, AnsiSequenceType, Cell, ControlSequence, CsiSequence, EscapeSequence, PrintableSequence, SgrAttributes } from './terminal/ansi/types.ts';
export { SgrComposer } from './terminal/sgr-composer.ts';
// Export strategies
export { ImmediateStrategy } from './terminal/strategies/immediate-strategy.ts';
export type { EmitCallback, LineEmissionStrategy } from './terminal/strategies/line-emission-strategy.ts';
export { StatefulTimeoutStrategy } from './terminal/strategies/stateful-timeout-strategy.ts';
export { TimeoutStrategy } from './terminal/strategies/timeout-strategy.ts';
export type { TerminalState } from './terminal/streaming-terminal.ts';
export { default as StreamingTerminal } from './terminal/streaming-terminal.ts';
export { default as TerminalTransform } from './terminal/terminal-transform.ts';
