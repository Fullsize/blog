'use strict';

// 优先取正文段落，避免重复标题或开头的代码块占用摘要。
function firstParagraph(page, stripHtml) {
  for (const match of (page.content || '').matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = stripHtml(match[1]).replace(/\s+/g, ' ').trim();
    if (text && text !== page.title) return text;
  }
}

function headMetadata(page, config, stripHtml) {
  if (page.__post) {
    if (page.description || page.excerpt) return;
    const description = firstParagraph(page, stripHtml);
    if (description) return { description };
    return;
  }

  const number = page.current > 1 ? `第 ${page.current} 页` : '';
  const site = config.title;
  let title = page.title;
  let description;
  if (page.__index) {
    title = config.subtitle || '';
    description = number ? `${site}的文章列表，${number}。` : config.description;
  } else if (page.archive) {
    const { year, month, day } = page;
    const period = (year ? `${year}年` : '') + (month ? `${month}月` : '') + (day ? `${day}日` : '');
    if (period) title = `${period}${title}`;
    description = `按时间浏览${site}${period ? `在${period}发布的` : '的全部'}文章。`;
  } else if (page.layout === 'category') {
    const parents = page.base.split('/').slice(1, -2);
    const category = [...parents, page.category].join(' / ');
    if (parents.length) title = `分类 - ${category}`;
    description = `浏览${site}「${category}」分类下的文章。`;
  } else if (page.layout === 'tag') {
    description = `浏览${site}带有「${page.tag}」标签的文章。`;
  } else if (page.layout === 'categories') {
    description = `按分类浏览${site}的文章，从感兴趣的主题开始阅读。`;
  } else if (page.layout === 'tags') {
    description = `浏览${site}的文章标签，按关键词查找相关文章。`;
  } else {
    return;
  }

  if (number) {
    title = [title, number].filter(Boolean).join(' - ');
    if (!page.__index) description += `${number}。`;
  }
  if (page.posts && (!page.__index || number)) {
    const titles = new Set();
    page.posts.forEach(post => {
      if (titles.size < 3) titles.add(`《${post.title}》`);
    });
    if (titles.size) description += `本页收录${[...titles].join('、')}。`;
  }
  return { title, description: page.description || page.excerpt || description };
}

// Fluid 在列表布局里重写 page.title；只在 head 渲染期间覆盖，不改横幅和导航。
const partial = hexo.extend.helper.get('partial');
hexo.extend.helper.register('partial', function (name, locals, options) {
  if (name !== '_partials/head.ejs') return partial.apply(this, arguments);
  const page = locals?.page || this.page;
  const metadata = headMetadata(page, this.config, this.strip_html);
  if (!metadata) return partial.apply(this, arguments);

  // 保留同一个 page，以免丢失 Fluid 在 head 中记录的脚本和样式状态。
  const { title, description } = page;
  try {
    Object.assign(page, metadata);
    return partial.call(this, name, locals, options);
  } finally {
    page.title = title;
    page.description = description;
  }
});
