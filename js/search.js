// search.js
let searchPosts = [];
let activeTag = 'all';

window.addEventListener('postsLoaded', (e) => {
  searchPosts = e.detail;
});

const searchInput = document.getElementById('search-input');
const tagsContainer = document.getElementById('tag-filters');

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    filterPosts(e.target.value, activeTag);
  });
}

if (tagsContainer) {
  tagsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag')) {
      // Update active state
      document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      
      activeTag = e.target.dataset.tag;
      filterPosts(searchInput.value, activeTag);
    }
  });
}

const filterPosts = (query, tag) => {
  const lowerQuery = query.toLowerCase();
  
  const filtered = searchPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(lowerQuery) || 
                          post.excerpt.toLowerCase().includes(lowerQuery);
    
    const matchesTag = tag === 'all' || (post.tags && post.tags.includes(tag));
    
    return matchesSearch && matchesTag;
  });
  
  if (typeof renderPosts === 'function') {
    renderPosts(filtered);
  }
};
