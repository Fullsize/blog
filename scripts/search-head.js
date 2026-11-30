'use strict';

const { originalPost } = require('../tools/search-policy');

hexo.extend.filter.register('template_locals', locals => {
  const { page, site } = locals;
  if (!page.__post) return locals;
  if (!page.content?.trim()) page.indexing = false;
  const original = originalPost(page, site);
  if (original) {
    page.canonical_path = original.path;
    locals.url = original.permalink;
  }
  return locals;
}, 20);

hexo.extend.filter.register('theme_inject', injects => {
  injects.head.raw('search-head', '<%- search_head() %>');
});

hexo.extend.helper.register('search_head', function () {
  const { page, config } = this;
  // 让爬虫读取 noindex；不要在 robots.txt 里屏蔽这些页面。
  if (page.indexing === false || page.layout === '404' || page.layout === 'links') {
    return '<meta name="robots" content="noindex, follow">';
  }

  let entity;
  if (this.is_post()) {
    const image = page.og_img || page.index_img || page.photos?.[0];
    entity = {
      '@type': 'BlogPosting',
      headline: page.title,
      mainEntityOfPage: this.full_url_for(page.canonical_path),
      author: { '@type': 'Person', name: page.author || config.author },
      datePublished: page.date.toISOString(),
      dateModified: page.updated?.toISOString(),
      image: image ? new URL(image, this.full_url_for(page.path)).href : undefined,
      inLanguage: config.language
    };
  } else if (page.__index && page.current === 1) {
    entity = {
      '@type': 'WebSite',
      name: config.title,
      url: this.full_url_for(''),
      description: config.description,
      inLanguage: config.language
    };
  } else {
    return '';
  }

  // 原样嵌入 JSON 时，标题中的 </script> 不能提前关闭标签。
  const json = JSON.stringify({ '@context': 'https://schema.org', ...entity }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
});
