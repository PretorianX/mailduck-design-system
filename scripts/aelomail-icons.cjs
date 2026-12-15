// Run from the design system. Pass the AeloMail web and mobile repo paths to sync.
const fs = require('node:fs');
const sharp = require('sharp');
const [web, mobile] = process.argv.slice(2);
const dir = 'public/aelomail';
const mark = fs.readFileSync(dir + '/mark.svg', 'utf8');
const write = (path, data) => {
  fs.mkdirSync(require('node:path').dirname(path), { recursive: true });
  fs.writeFileSync(path, data);
};
async function generate() {
  write(dir + '/favicon.svg', mark);
  const render = (size, tile = false) => {
    const svg = tile
      ? mark
          .replace(/viewBox="[^"]+"/, 'viewBox="-11 -14 88 88"')
          .replace(
            '<path',
            '<rect x="-11" y="-14" width="88" height="88" fill="#FFF9F2"/><path',
          )
      : mark;
    const image = sharp(Buffer.from(svg), { density: 2304 }).resize(size);
    return (tile ? image.removeAlpha() : image).png().toBuffer();
  };
  const sizes = [16, 32, 64];
  const frames = await Promise.all(sizes.map((n) => render(n)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header[2] = 1;
  header[4] = sizes.length;
  let offset = header.length;
  frames.forEach((png, i) => {
    const pos = 6 + 16 * i;
    header[pos] = header[pos + 1] = sizes[i];
    header[pos + 4] = 1;
    header[pos + 6] = 32;
    header.writeUInt32LE(png.length, pos + 8);
    header.writeUInt32LE(offset, pos + 12);
    offset += png.length;
    write(dir + '/favicon-' + sizes[i] + '.png', png);
  });
  if (web) {
    write(web + '/public/favicon.ico', Buffer.concat([header, ...frames]));
    write(web + '/public/images/aelomail-mark.svg', mark);
  }
  for (const [file, n] of [
    ['apple-touch-icon', 180],
    ['icon-192', 192],
    ['icon-512', 512],
    ['ios-1024', 1024],
  ]) {
    const png = await render(n, true);
    write(dir + '/' + file + '.png', png);
    if (web && n !== 1024) write(web + '/public/images/' + file + '.png', png);
    if (mobile && n === 1024)
      write(
        mobile + '/ios/App/Assets.xcassets/AppIcon.appiconset/Cherry.png',
        png,
      );
  }
  if (!mobile) return;
  const ios = mobile + '/ios/App/Assets.xcassets';
  const info = { author: 'xcode', version: 1 };
  const catalog = (folder, images) =>
    write(
      ios + folder + '/Contents.json',
      JSON.stringify({ info, images }, null, 2) + '\n',
    );
  catalog('');
  catalog('/AppIcon.appiconset', [
    {
      idiom: 'universal',
      platform: 'ios',
      size: '1024x1024',
      filename: 'Cherry.png',
    },
  ]);
  catalog(
    '/CherryMark.imageset',
    [1, 2, 3].map((scale) => ({
      idiom: 'universal',
      scale: scale + 'x',
      filename: 'mark-' + scale + '.png',
    })),
  );
  for (const scale of [1, 2, 3])
    write(
      ios + '/CherryMark.imageset/mark-' + scale + '.png',
      await render(scale * 40),
    );
  const res = mobile + '/android/app/src/main/res/';
  const paths = [...mark.matchAll(/<path[^>]*d="([^"]+)"/g)];
  if (paths.length !== 2) throw Error('Expected two Cherry paths');
  for (const [name, viewport, offset] of [
    ['cherry_mark', 64, 0],
    ['cherry_foreground', 114, 24],
    ['cherry_mono', 114, 24],
  ]) {
    const colors =
      name === 'cherry_mono'
        ? ['#000000', '#000000']
        : [mark.match(/fill="(.*?)"/)[1], mark.match(/<path fill="(.*?)"/)[1]];
    write(
      res + 'drawable/' + name + '.xml',
      `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="${viewport}" android:viewportHeight="${viewport}">
    <group android:translateX="${offset}" android:translateY="${offset ? 27 : 0}">
${paths.map(([, d], i) => '        <path android:fillColor="' + colors[i] + '" android:pathData="' + d + '" />').join('\n')}
    </group>
</vector>\n`,
    );
  }
}
generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
