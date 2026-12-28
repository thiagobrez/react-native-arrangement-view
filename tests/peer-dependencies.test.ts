import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('the peer dependencies accept any later React and React Native', () => {
  const { peerDependencies } = JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8')
  );
  for (const [name, range] of Object.entries<string>(peerDependencies)) {
    assert.match(
      range,
      /^>=\d+\.\d+\.\d+$/,
      `${name} is pinned to ${range}, so npm refuses to install the library in an app on another version`
    );
  }
});
