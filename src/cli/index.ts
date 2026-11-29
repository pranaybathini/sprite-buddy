import { describeError } from './report';
import { run } from './run';

run(process.argv.slice(2)).catch((err: unknown) => {
  console.error(describeError(err));
  process.exitCode = 1;
});
