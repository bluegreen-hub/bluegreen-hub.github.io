let allPosts = [];

const fetchPosts = async () => {
  try {
    const response = await fetch('posts.json');
    if (!response.ok) {
      throw new Error('Failed to load posts.json');
    }
    allPosts = await response.json();
    window.dispatchEvent(new CustomEvent('postsLoaded', { detail: allPosts }));
    renderPosts(allPosts);
    extractTags(allPosts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    document.getElementById('posts-container').innerHTML = '<p>게시글을 불러오는데 실패했습니다. (GitHub Actions가 빌드를 완료하면 표시됩니다)</p>';
  }
};

const renderPosts = (postsToRender) => {
  const container = document.getElementById('posts-container');
  if (!container) return; // Only run on index.html
  
  container.innerHTML = '';
  
  if (postsToRender.length === 0) {
    container.innerHTML = '<p>게시글이 없습니다.</p>';
    return;
  }

  postsToRender.forEach(post => {
    const card = document.createElement('a');
    card.href = `post.html?file=${encodeURIComponent(post.file)}`;
    card.className = 'post-card';
    
    const tagsHtml = post.tags && post.tags.length > 0 
      ? `<div class="post-tags">${post.tags.map(tag => `<span>#${tag}</span>`).join('')}</div>`
      : '';

    card.innerHTML = `
      <h2>${post.title}</h2>
      <span class="post-date">${post.date}</span>
      <p class="post-excerpt">${post.excerpt}</p>
      ${tagsHtml}
    `;
    
    container.appendChild(card);
  });
};

const extractTags = (posts) => {
  const tagsContainer = document.getElementById('tag-filters');
  if (!tagsContainer) return;
  
  const tagsSet = new Set();
  posts.forEach(post => {
    if (post.tags) {
      post.tags.forEach(tag => tagsSet.add(tag));
    }
  });

  const tagsArray = Array.from(tagsSet).sort();
  tagsContainer.innerHTML = '<span class="tag active" data-tag="all">All</span>';
  
  tagsArray.forEach(tag => {
    const tagEl = document.createElement('span');
    tagEl.className = 'tag';
    tagEl.textContent = `#${tag}`;
    tagEl.dataset.tag = tag;
    tagsContainer.appendChild(tagEl);
  });
};

// Initialize if on index page
if (document.getElementById('posts-container')) {
  fetchPosts();
}
