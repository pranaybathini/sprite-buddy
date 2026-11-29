import { SheetError } from '../core/analyze';
import { printable, stripControls } from './files';

/** The text to show for a failed command, with nothing in it that can drive the terminal. */
export function describeError(err: unknown): string {
  const e = err as NodeJS.ErrnoException | undefined;
  // expected problems get one line; anything else keeps its stack for a bug report
  if (e instanceof SheetError) return printable(e.message);
  if (typeof e?.code === 'string' && e.code.startsWith('ERR_PARSE_ARGS')) return stripControls(e.message);
  const text = e instanceof Error ? (e.stack ?? e.message) : String(err);
  // only stack frames keep their line breaks, so a name with a line feed in it cannot forge a line of output
  const lines = text.split('\n');
  const frames = lines.findIndex((line) => /^\s+at /.test(line));
  const head = printable(lines.slice(0, frames < 0 ? lines.length : frames).join(' '));
  return frames < 0 ? head : `${head}\n${stripControls(lines.slice(frames).join('\n'))}`;
}
