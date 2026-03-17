import fs from 'fs';
import { marked } from 'marked';
import puppeteer from 'puppeteer';

const inputFile = process.argv[2];
if (!inputFile) {
  console.error('Usage: node generate-pdf.mjs <markdown-file>');
  process.exit(1);
}

const baseName = inputFile.replace(/\.md$/i, '');
const md = fs.readFileSync(inputFile, 'utf-8');
// Custom renderer: convert ```mermaid blocks to <div class="mermaid"> instead of <pre><code>
const renderer = new marked.Renderer();
const originalCode = renderer.code.bind(renderer);
renderer.code = function ({ text, lang }) {
  if (lang === 'mermaid') {
    return `<div class="mermaid">${text}</div>\n`;
  }
  return originalCode({ text, lang });
};

const htmlBody = marked.parse(md, { renderer });

// Extract first heading for title
const titleMatch = md.match(/^#\s+(.+)/m);
const title = titleMatch ? titleMatch[1] : baseName;

const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Noto Sans KR', sans-serif;
    color: #1a1a2e;
    line-height: 1.8;
    padding: 48px 56px;
    font-size: 14px;
    background: #fff;
  }

  h1, h2, h3 {
    color: #0f3460;
    margin-top: 28px;
    margin-bottom: 12px;
    font-weight: 700;
  }

  h1 { font-size: 24px; border-bottom: 3px solid #0f3460; padding-bottom: 8px; }
  h2 { font-size: 18px; border-bottom: 1px solid #ddd; padding-bottom: 6px; }
  h3 { font-size: 15px; }

  p { margin: 8px 0; }

  ul, ol {
    margin: 8px 0 8px 24px;
  }

  li { margin: 4px 0; }

  a {
    color: #1a73e8;
    text-decoration: none;
  }

  .code-block-wrapper {
    position: relative;
    margin: 12px 0;
  }

  pre {
    background: #1e1e2e;
    color: #cdd6f4;
    border-radius: 8px;
    padding: 16px 20px;
    overflow-x: auto;
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.6;
  }

  code {
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: 13px;
  }

  p code, li code {
    background: #e8eaf6;
    color: #283593;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12.5px;
  }

  .copy-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    background: #45475a;
    color: #cdd6f4;
    border: 1px solid #585b70;
    border-radius: 6px;
    padding: 4px 12px;
    font-size: 11px;
    font-family: 'Noto Sans KR', sans-serif;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s;
    user-select: none;
  }

  .copy-btn:hover {
    background: #585b70;
  }

  .copy-btn.copied {
    background: #40a02b;
    border-color: #40a02b;
  }

  .copy-btn svg {
    width: 14px;
    height: 14px;
  }

  .lang-label {
    position: absolute;
    top: 8px;
    left: 12px;
    font-size: 10px;
    color: #7f849c;
    font-family: 'JetBrains Mono', monospace;
    text-transform: uppercase;
  }

  sup a {
    font-size: 11px;
    color: #888;
  }

  hr {
    border: none;
    border-top: 1px solid #eee;
    margin: 20px 0;
  }

  .mermaid {
    margin: 16px 0;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 8px;
    border: 1px solid #e0e0e0;
    text-align: center;
  }

  @media print {
    body { padding: 32px 40px; }
    .copy-btn {
      display: none !important;
    }
    pre {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
</style>
</head>
<body>
${htmlBody}
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  mermaid.initialize({ startOnLoad: true, theme: 'default', flowchart: { useMaxWidth: true, htmlLabels: true } });
</script>
<script>
  // Copy icon SVG
  var copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  var checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  // Fallback copy using textarea (for older browsers / non-HTTPS)
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch(e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyCode(btn, codeText) {
    function onSuccess() {
      btn.innerHTML = checkIcon + ' \uBCF5\uC0AC \uC644\uB8CC';
      btn.classList.add('copied');
      setTimeout(function() {
        btn.innerHTML = copyIcon + ' \uBCF5\uC0AC';
        btn.classList.remove('copied');
      }, 2000);
    }

    function onFail() {
      btn.textContent = '\uBCF5\uC0AC \uC2E4\uD328';
      setTimeout(function() {
        btn.innerHTML = copyIcon + ' \uBCF5\uC0AC';
      }, 2000);
    }

    // Try modern Clipboard API first
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(codeText).then(onSuccess).catch(function() {
        // Clipboard API failed (e.g. not HTTPS), try fallback
        if (fallbackCopy(codeText)) { onSuccess(); } else { onFail(); }
      });
    } else {
      // No Clipboard API, use fallback
      if (fallbackCopy(codeText)) { onSuccess(); } else { onFail(); }
    }
  }

  // Wrap all <pre> blocks with a wrapper div and add copy button
  document.querySelectorAll('pre').forEach(function(pre) {
    var wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    // Detect language from code element class
    var codeEl = pre.querySelector('code');
    var lang = '';
    if (codeEl) {
      var cls = codeEl.className || '';
      var match = cls.match(/language-(\\w+)/);
      if (match) lang = match[1];
    }

    if (lang) {
      var label = document.createElement('span');
      label.className = 'lang-label';
      label.textContent = lang;
      wrapper.appendChild(label);
      pre.style.paddingTop = '32px';
    }

    var btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.innerHTML = copyIcon + ' \uBCF5\uC0AC';

    // Get the code text content
    var textSource = codeEl || pre;
    btn.addEventListener('click', function() {
      copyCode(btn, textSource.textContent);
    });

    wrapper.appendChild(btn);
  });
</script>
</body>
</html>`;

// Write standalone HTML file
const htmlPath = baseName + '.html';
const pdfPath = baseName + '.pdf';

fs.writeFileSync(htmlPath, html, 'utf-8');
console.log('HTML 생성 완료: ' + htmlPath);

// Also generate PDF (copy buttons hidden in print)
const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle0' });

// Wait for Mermaid diagrams to render
await page.evaluate(() => {
  return new Promise((resolve) => {
    const check = () => {
      const pending = document.querySelectorAll('.mermaid:not([data-processed])');
      if (pending.length === 0) resolve();
      else setTimeout(check, 200);
    };
    setTimeout(check, 1000);
  });
});

await page.pdf({
  path: pdfPath,
  format: 'A4',
  printBackground: true,
  margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
});

await browser.close();
console.log('PDF 생성 완료: ' + pdfPath);
