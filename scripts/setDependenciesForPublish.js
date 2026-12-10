const fs = require('node:fs/promises');
const { glob } = require('glob');

const updatePackageJson = async (file) => {
  console.log('file', file);

  const pkg = JSON.parse(await fs.readFile(file, 'utf8'));
  for (const key in pkg.dependencies) {
    if (key.startsWith('@trustvc/')) {
      pkg.dependencies[key] = '*';
    }
  }

  await fs.writeFile(file, JSON.stringify(pkg, null, 2), 'utf8');
};

module.exports = async function setDependenciesForPublish() {
  const files = await glob(__dirname + '/../' + '**/package.json', { ignore: 'node_modules/**' });
  await Promise.all(files.map(updatePackageJson));
};

if (require.main === module) {
  module.exports().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
