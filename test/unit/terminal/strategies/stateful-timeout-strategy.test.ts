import assert from 'assert';
import { StatefulTimeoutStrategy } from '../../../../src/terminal/strategies/stateful-timeout-strategy.ts';
import StreamingTerminal from '../../../../src/terminal/streaming-terminal.ts';

// Both 2,000-run timer measurements observed Date.now() one millisecond short.
const TIMER_CLOCK_SLACK_MS = 1;

describe('StatefulTimeoutStrategy', () => {
  describe('immediate emission on newline', () => {
    it('should emit immediately on newline', () => {
      const strategy = new StatefulTimeoutStrategy();
      const terminal = new StreamingTerminal();

      const state = terminal.write('hello\n');
      const shouldEmit = strategy.onWrite(terminal, state);

      assert.strictEqual(shouldEmit, true);
    });
  });

  describe('volatile timeout for progress bars', () => {
    it('should use short timeout for carriage return', (done) => {
      const strategy = new StatefulTimeoutStrategy({ volatileTimeout: 50, stableTimeout: 200 });
      const terminal = new StreamingTerminal();
      const startedAt = Date.now();

      strategy.setEmitCallback(() => {
        assert.ok(Date.now() - startedAt >= 50 - TIMER_CLOCK_SLACK_MS, 'Should not emit before volatile timeout');
        strategy.dispose();
        done();
      });

      const state = terminal.write('Progress: 10%\r');
      const shouldEmit = strategy.onWrite(terminal, state);

      assert.strictEqual(shouldEmit, false); // Not immediate
    });

    it('should use short timeout for cursor movement', (done) => {
      const strategy = new StatefulTimeoutStrategy({ volatileTimeout: 50, stableTimeout: 200 });
      const terminal = new StreamingTerminal();
      const startedAt = Date.now();

      strategy.setEmitCallback(() => {
        assert.ok(Date.now() - startedAt >= 50 - TIMER_CLOCK_SLACK_MS, 'Should not emit before volatile timeout');
        strategy.dispose();
        done();
      });

      terminal.write('ABC');
      const state = terminal.write('\x1b[2D'); // Cursor back
      const shouldEmit = strategy.onWrite(terminal, state);

      assert.strictEqual(shouldEmit, false);
    });

    it('should use short timeout for erasure', (done) => {
      const strategy = new StatefulTimeoutStrategy({ volatileTimeout: 50, stableTimeout: 200 });
      const terminal = new StreamingTerminal();
      const startedAt = Date.now();

      strategy.setEmitCallback(() => {
        assert.ok(Date.now() - startedAt >= 50 - TIMER_CLOCK_SLACK_MS, 'Should not emit before volatile timeout');
        strategy.dispose();
        done();
      });

      terminal.write('ABCDEF');
      const state = terminal.write('\x1b[K'); // Erase to end
      const shouldEmit = strategy.onWrite(terminal, state);

      assert.strictEqual(shouldEmit, false);
    });
  });

  describe('stable timeout for normal output', () => {
    it('should use longer timeout for stable lines', (done) => {
      const strategy = new StatefulTimeoutStrategy({ volatileTimeout: 50, stableTimeout: 200 });
      const terminal = new StreamingTerminal();
      const startedAt = Date.now();

      strategy.setEmitCallback(() => {
        assert.ok(Date.now() - startedAt >= 200 - TIMER_CLOCK_SLACK_MS, 'Should not emit before stable timeout');
        strategy.dispose();
        done();
      });

      const state = terminal.write('normal output');
      const shouldEmit = strategy.onWrite(terminal, state);

      assert.strictEqual(shouldEmit, false);
    });
  });

  describe('timer cancellation', () => {
    it('should cancel timer on newline', (done) => {
      const strategy = new StatefulTimeoutStrategy({ volatileTimeout: 50, stableTimeout: 200 });
      const terminal = new StreamingTerminal();
      let callbackCount = 0;

      strategy.setEmitCallback(() => {
        callbackCount++;
      });

      // Start a volatile timeout
      terminal.write('Progress\r');
      const state1 = terminal.write('');
      strategy.onWrite(terminal, state1);

      // Then newline before timeout fires
      process.nextTick(() => {
        const state2 = terminal.write('\n');
        const shouldEmit = strategy.onWrite(terminal, state2);
        assert.strictEqual(shouldEmit, true);

        // Wait to ensure callback wasn't called twice
        setTimeout(() => {
          assert.strictEqual(callbackCount, 0, 'Callback should not fire after newline');
          strategy.dispose();
          done();
        }, 100);
      });
    });
  });

  describe('flush', () => {
    it('should flush remaining content', () => {
      const strategy = new StatefulTimeoutStrategy();
      const terminal = new StreamingTerminal();

      terminal.write('partial');
      const shouldFlush = strategy.flush();

      assert.strictEqual(shouldFlush, true);
      strategy.dispose();
    });
  });
});
