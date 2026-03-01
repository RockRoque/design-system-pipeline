import { runExtraction } from '../src/extractor/run-extraction';

const url = process.argv[2];
if (!url) {
  console.error('Usage: pnpm extract <url> [output-dir]');
  process.exit(1);
}

const outputDir = process.argv[3] || './output';

runExtraction({ url, outputDir, slow: process.argv.includes('--slow') })
  .then(() => console.log('Extraction complete.'))
  .catch((err) => {
    console.error('Extraction failed:', err);
    process.exit(1);
  });
