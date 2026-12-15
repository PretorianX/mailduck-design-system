import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const work = mkdtempSync(join(tmpdir(), 'cherry-'));
try {
  const path = 'public/aelomail';
  const output = join(work, path);
  mkdirSync(output, { recursive: true });
  copyFileSync(join(path, 'mark.svg'), join(output, 'mark.svg'));
  execFileSync(process.execPath, [resolve('scripts/aelomail-icons.cjs')], {
    cwd: work,
  });
  for (const file of readdirSync(output).filter((f) => f.endsWith('.png'))) {
    const decode = (p) =>
      sharp(p).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const actual = await decode(join(output, file));
    const reference = await decode(join(path, file));
    assert.equal(actual.info.width, reference.info.width, file);
    assert.equal(actual.info.height, reference.info.height, file);
    const changed = actual.data.reduce(
      (total, c, i) => total + Number(Math.abs(c - reference.data[i]) > 8),
      0,
    );
    assert.ok(
      changed / actual.data.length < 0.001,
      `${file} differs from the checked-in artwork`,
    );
    console.log(file, changed, 'channels outside tolerance');
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
