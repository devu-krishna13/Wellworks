(function (window) {
  'use strict';

  var API_BASE = 'https://writepost.app/api/v1/projects/blogs';
  var API_KEY = 'pk_ea304d6bcbe1e784b3164871d71d3d597a66f99b11da1b01';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoStr) {
    if (!isoStr) return '';
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function fetchJson(url, headers) {
    return fetch(url, {
      method: 'GET',
      headers: headers || { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) {
        var err = new Error('WritePost API error: ' + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    });
  }

  function fetchWithProxyFallback(proxyUrl, directUrl) {
    return fetchJson(proxyUrl, { 'Accept': 'application/json' }).catch(function () {
      return fetchJson(directUrl, {
        'X-API-KEY': API_KEY,
        'Accept': 'application/json'
      });
    });
  }

  function fetchPosts(page, perPage) {
    var p = page || 1;
    var pp = perPage || 12;
    return fetchWithProxyFallback(
      'api/blogs.php?page=' + encodeURIComponent(p) + '&per_page=' + encodeURIComponent(pp),
      API_BASE + '?page=' + encodeURIComponent(p) + '&per_page=' + encodeURIComponent(pp)
    );
  }

  function fetchPostBySlug(slug) {
    return fetchWithProxyFallback(
      'api/blogs.php?slug=' + encodeURIComponent(slug),
      API_BASE + '/' + encodeURIComponent(slug)
    );
  }

  function renderBlogCard(blog) {
    var href = 'blog-post.html?slug=' + encodeURIComponent(blog.slug || '');
    var imgSrc = blog.cover_image_url || 'assets/images/wellworks-insight-1.jpg';
    var imgAlt = escapeHtml(blog.cover_image_alt || blog.title || 'Wellworks article');
    var catName = escapeHtml((blog.category && blog.category.name) ? blog.category.name : 'Insights');
    var title = escapeHtml(blog.title || '');
    var excerpt = escapeHtml(blog.excerpt || '');
    var dateStr = formatDate(blog.published_at || blog.created_at);
    var author = escapeHtml(blog.author_name || '');
    var metaLine = [dateStr, author ? 'By ' + author : ''].filter(Boolean).join(' · ');

    return (
      '<a href="' + href + '" class="bg-white rounded-xl overflow-hidden border border-surface border-b-[3px] border-b-coral shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col group">' +
        '<div class="aspect-video overflow-hidden bg-navy">' +
          '<img src="' + escapeHtml(imgSrc) + '" alt="' + imgAlt + '" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" loading="lazy" />' +
        '</div>' +
        '<div class="p-6 flex-1 flex flex-col">' +
          '<span class="text-[11px] font-bold uppercase tracking-[0.18em] text-coral">' + catName + '</span>' +
          '<h3 class="mt-2 text-[17px] leading-[1.35] font-bold text-navy group-hover:text-coral transition">' + title + '</h3>' +
          (excerpt ? '<p class="mt-2.5 text-[13px] text-ink/80 leading-[21px] font-normal flex-1">' + excerpt + '</p>' : '<div class="flex-1"></div>') +
          '<p class="mt-5 pt-4 border-t border-surface text-[12px] text-muted font-normal">' + (metaLine || 'Wellworks Insights') + '</p>' +
        '</div>' +
      '</a>'
    );
  }

  window.WritePostClient = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    fetchPosts: fetchPosts,
    fetchPostBySlug: fetchPostBySlug,
    renderBlogCard: renderBlogCard
  };
})(window);
