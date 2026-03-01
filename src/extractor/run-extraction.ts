import { chromium, type Page } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { extractCSSCustomProperties, extractTypography, detectCSSConvention } from './tokens/extract-tokens';
import { detectFramework, extractCustomElements, extractShadowDOMHosts, extractInteractiveElements } from './components/extract-components';

export interface ExtractionOptions {
  url: string;
  outputDir: string;
  darkMode?: boolean;
  slow?: boolean;
  screenshotFullPage?: boolean;
}

export async function runExtraction(options: ExtractionOptions) {
  const { url, outputDir, slow = false, screenshotFullPage = true } = options;

  mkdirSync(outputDir, { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: slow ? 'networkidle' : 'domcontentloaded' });

  if (slow) {
    await page.waitForTimeout(3000);
  }

  console.log('Extracting CSS custom properties...');
  const cssProps = await page.evaluate(extractCSSCustomProperties());

  console.log('Extracting typography...');
  const typography = await page.evaluate(extractTypography());

  console.log('Detecting CSS conventions...');
  const cssConvention = await page.evaluate(detectCSSConvention());

  console.log('Detecting framework...');
  const framework = await page.evaluate(detectFramework());

  console.log('Extracting custom elements...');
  const customElements = await page.evaluate(extractCustomElements());

  console.log('Extracting Shadow DOM hosts...');
  const shadowDOMHosts = await page.evaluate(extractShadowDOMHosts());

  console.log('Extracting interactive elements...');
  const interactives = await page.evaluate(extractInteractiveElements());

  if (screenshotFullPage) {
    console.log('Taking full-page screenshot...');
    await page.screenshot({
      path: join(outputDir, 'screenshots', 'full-page.png'),
      fullPage: true,
    });
  }

  const result = {
    url,
    extractedAt: new Date().toISOString(),
    framework,
    cssConvention,
    tokens: {
      cssCustomProperties: cssProps,
      typography,
    },
    components: {
      customElements,
      shadowDOMHosts,
      interactiveElements: interactives,
    },
  };

  const outputPath = join(outputDir, 'extraction-raw.json');
  writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`Raw extraction saved to ${outputPath}`);

  await browser.close();
  return result;
}
