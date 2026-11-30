'use strict';

const { isIndexablePost } = require('../tools/search-policy');

function absoluteUrl(base, route) {
  // 路由是文件名，路径中的 # 和 % 不是 URL 的片段或转义序列。
  const path = route.replace(/(^|\/)index\.html$/, '$1');
  return base + path.split('/').map(encodeURIComponent).join('/');
}

function xmlText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

hexo.extend.generator.register('search-discovery', function (locals) {
  const { config, route } = this;
  const base = config.url.replace(/\/+$/, '') + '/';
  const candidates = new Set();
  const add = path => candidates.add(route.format(path));
  const directory = path => (path || '').replace(/\/?$/, '/');

  add(directory(config.index_generator.path));
  if (locals.posts.length) add(directory(config.archive_dir));

  locals.posts.forEach(post => {
    if (isIndexablePost(post, locals)) add(post.path);
  });

  for (const [collection, dir] of [[locals.categories, config.category_dir], [locals.tags, config.tag_dir]]) {
    if (!collection.length) continue;
    add(directory(dir));
    collection.forEach(item => {
      if (item.length) add(item.path);
    });
  }

  locals.pages.forEach(page => {
    const path = route.format(page.path);
    // 关于页即使没有 Markdown 正文，也会从主题配置渲染作者资料。
    if (page.indexing === false || page.layout === '404' || page.layout === 'links' || path === '404.html') {
      candidates.delete(path);
    } else if (page.layout === 'about' || (/\.html?$/.test(path) && page.content?.trim())) {
      add(path);
    }
  });

  return [{
    path: 'sitemap.xml',
    // Hexo 并行执行生成器；等路由就绪后再筛选，避免增量构建读到旧路由。
    data: () => {
      const urls = route.list().filter(path => candidates.has(path)).sort();
      const entries = urls.map(path => `  <url><loc>${xmlText(absoluteUrl(base, path))}</loc></url>`);
      return ['<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>', ''].join('\n');
    }
  }, {
    path: 'robots.txt',
    data: `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(base, 'sitemap.xml')}\n`
  }];
});
