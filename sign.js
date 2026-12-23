// The program has no paid Apple certificate. A Mac with an M chip refuses a changed program without any signature, so it gets a local one.
const { execFileSync } = require('child_process'), path = require('path');
exports.default = async c => {
  if (c.electronPlatformName !== 'darwin' || /-temp$/.test(c.appOutDir)) return;   // the two halves are signed after they are joined
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', path.join(c.appOutDir, c.packager.appInfo.productFilename + '.app')], { stdio: 'inherit' });
};
