// post-loader.js
const urlParams = new URLSearchParams(window.location.search);
const fileParam = urlParams.get('file');
const postContentEl = document.getElementById('post-content');
const postMetaEl = document.getElementById('post-meta');

const GITHUB_USERNAME = 'bluegreen-hub'; // GitHub Username
const REPO_NAME = `${GITHUB_USERNAME}.github.io`;
const REPO_ID = 'R_kgDOSXY-EQ'; // 사용자 입력 필요
const CATEGORY_ID = 'DIC_kwDOSXY-Ec4C8jn0'; // 사용자 입력 필요

const loadPost = async () => {
  if (!fileParam) {
    postContentEl.innerHTML = '<p>게시글을 찾을 수 없습니다.</p>';
    return;
  }

  try {
    const response = await fetch(`pages/${fileParam}`);
    if (!response.ok) {
      throw new Error('Failed to load markdown file');
    }
    
    const content = await response.text();
    parseAndRender(content);
  } catch (error) {
    console.error('Error loading post:', error);
    postContentEl.innerHTML = '<p>게시글을 불러오는데 실패했습니다.</p>';
  }
};

const parseAndRender = (content) => {
  let markdown = content;
  let metadata = {};

  // Remove UTF-8 BOM if present
  if (markdown.charCodeAt(0) === 0xFEFF) {
    markdown = markdown.slice(1);
  }

  // Parse Front Matter
  const frontMatterMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  
  if (frontMatterMatch) {
    const frontMatter = frontMatterMatch[1];
    markdown = frontMatterMatch[2];

    const lines = frontMatter.split(/\r?\n/);
    lines.forEach((line) => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim();
        let value = line.substring(colonIndex + 1).trim();

        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }

        if (key === 'tags' && value.startsWith('[') && value.endsWith(']')) {
          try {
            value = JSON.parse(value);
          } catch {
            value = value.slice(1, -1).split(',').map((tag) => tag.trim().replace(/^['"]|['"]$/g, ''));
          }
        }
        metadata[key] = value;
      }
    });
  }

  // Render Meta
  if (metadata.title) {
    document.title = `${metadata.title} - My GitHub Blog`;
    
    let metaHtml = `<h1>${metadata.title}</h1>`;
    let metaInfo = [];
    if (metadata.date) metaInfo.push(metadata.date);
    if (metadata.category) metaInfo.push(metadata.category);
    if (metadata.tags && Array.isArray(metadata.tags)) {
      metaInfo.push(metadata.tags.map(t => `#${t}`).join(' '));
    }
    
    if (metaInfo.length > 0) {
      metaHtml += `<div class="meta-info">${metaInfo.join(' &bull; ')}</div>`;
    }
    
    if (postMetaEl) postMetaEl.innerHTML = metaHtml;
  }

  // Render Markdown
  postContentEl.innerHTML = marked.parse(markdown);

  // Apply Prism.js
  if (window.Prism) {
    Prism.highlightAll();
  }

  // Load Giscus
  loadGiscus();
};

const loadGiscus = () => {
  const container = document.getElementById('giscus-container');
  if (!container) return;
  
  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.setAttribute('data-repo', `${GITHUB_USERNAME}/${REPO_NAME}`);
  script.setAttribute('data-repo-id', REPO_ID);
  script.setAttribute('data-category', 'General');
  script.setAttribute('data-category-id', CATEGORY_ID);
  script.setAttribute('data-mapping', 'pathname');
  script.setAttribute('data-strict', '0');
  script.setAttribute('data-reactions-enabled', '1');
  script.setAttribute('data-emit-metadata', '1');
  script.setAttribute('data-input-position', 'bottom');
  
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  script.setAttribute('data-theme', currentTheme === 'dark' ? 'transparent_dark' : 'light');
  
  script.setAttribute('data-lang', 'ko');
  script.setAttribute('crossorigin', 'anonymous');
  script.async = true;

  container.appendChild(script);
};

// Listen for theme changes to update Giscus
window.addEventListener('themeChanged', (e) => {
  const iframe = document.querySelector('iframe.giscus-frame');
  if (!iframe) return;
  const theme = e.detail === 'dark' ? 'transparent_dark' : 'light';
  iframe.contentWindow.postMessage(
    { giscus: { setConfig: { theme } } },
    'https://giscus.app'
  );
});

if (postContentEl) {
  loadPost();
}
