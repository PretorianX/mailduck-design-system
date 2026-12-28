import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import ReactDOM from 'react-dom';

interface PackageManifest {
  peerDependencies: {
    react: string;
    'react-dom': string;
  };
}

function readManifest(): PackageManifest {
  return JSON.parse(
    readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'),
  ) as PackageManifest;
}

function peerAllowsMajor(range: string, major: number): boolean {
  return range.split('||').some((part) => part.trim().startsWith(`^${major}.`));
}

describe('React compatibility', () => {
  it('declares peer support for React 18 and React 19', () => {
    const { peerDependencies } = readManifest();

    expect(peerAllowsMajor(peerDependencies.react, 18)).toBe(true);
    expect(peerAllowsMajor(peerDependencies.react, 19)).toBe(true);
    expect(peerAllowsMajor(peerDependencies['react-dom'], 18)).toBe(true);
    expect(peerAllowsMajor(peerDependencies['react-dom'], 19)).toBe(true);
  });

  it('runs against a matching React and React DOM major', () => {
    const reactMajor = Number(React.version.split('.')[0]);
    const reactDomMajor = Number(ReactDOM.version.split('.')[0]);

    expect([18, 19]).toContain(reactMajor);
    expect(reactDomMajor).toBe(reactMajor);
  });
});
