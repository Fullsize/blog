'use strict';

// Notion 同步会重写 Markdown。只合并人工核对过的镜像，不根据标题猜测重复内容。
const originalSlugs = {
  '4d764cfe-edb4-40b1-8ca6-0d9310f2fd97': 'code/Miniconda安装使用',
  '1fc5bedb-44ff-441c-bdaf-345e88803365': 'code/haxi/index',
  '288841bd-614d-80e6-b070-c3d9a5add026': 'code/javascript/cryptojs 加解密,简化方法',
  '1bc841bd-614d-8050-b805-d69150763ec3': 'code/javascript/css in js',
  '86680a14-b8b6-48b9-bb75-6a21a73c71ff': 'code/javascript/js 对象对比是否相等',
  '1bc841bd-614d-80e9-8e21-f2f6fd97e181': 'code/javascript/js中for和forEach性能区别',
  '136841bd-614d-80ac-81b8-f18d916f4203': 'code/react/react18-d',
  'de577e5a-9f84-4bdd-bc0b-238ed962cc22': 'code/react/常用的react hooks',
  'e1397272-2528-4f86-a11d-cda9161f9629': 'code/react/react fiber',
  'afda562a-d523-499c-b4ca-a9df6a0bb187': 'code/react/react生命周期和执行顺序',
  '24f76700-6de1-4449-9866-f0b125d7699b': 'code/react/react组件传参方式',
  'a68ff626-aef3-407a-9bc5-73608ca84206': 'code/react/react key的作用',
  '25d1f8e9-bd43-4588-8c67-187b57a67f85': 'code/javascript/for in 与 for of',
  'cb79ceb6-de35-438e-8cb4-471cf00c503f': 'code/javascript/闭包',
  '0efdc835-fcf7-4b5e-b09e-22c925f00bf8': 'code/javascript/CSS 预编译和后编译的区别',
  '69babec3-1d96-4a6c-80c9-152310c421a5': 'code/typescript的高阶用法',
  '210216b8-5598-433d-aded-71b6b942049c': 'code/Tailwind CSS 介绍',
  '1bc841bd-614d-80eb-8afa-f08fc35dad18': 'code/react/react19的改进和新功能',
  '1bc841bd-614d-80a3-82f5-cc334e155ab7': 'code/vue/vue中watch和computed的区别',
  '1c3841bd-614d-80cf-9774-ea201f10626d': 'code/javascript/ajax封装',
  '1c3841bd-614d-80f9-a2c3-c47ce368e4e2': 'code/javascript/预检请求',
  '1c4841bd-614d-8009-899b-ca6dbd068385': 'code/javascript/字符串去除多余的空格',
  '1c9841bd-614d-80a6-9de7-c75dddc8b5f8': 'code/javascript/proformance',
  '1c9841bd-614d-80e7-8b71-c8fbafb68cd2': 'code/typescript/ts中type和interface的区别',
  '21d841bd-614d-806a-8e3a-ee6d7e09eb09': 'code/javascript/firebase 登录方法封装',
  '21d841bd-614d-8008-9b04-d6019065efb0': 'code/javascript/web录音封装',
  '278841bd-614d-808d-b3a8-c32d25b2320e': 'code/javascript/web woker 的封装使用（基于comlink）',
  '288841bd-614d-80ff-980a-c0e92416612b': 'code/javascript/localforage 简化封装',
  '288841bd-614d-80fe-acf0-cf0a3c38749f': 'code/javascript/zustand的持久化',
  '288841bd-614d-80d8-8706-f0a5077c945f': 'code/react/React use使用'
};

function originalPost(post, site) {
  const slug = originalSlugs[post.notion_id];
  if (!slug) return;
  const original = site.posts.findOne({ slug });
  // 原文下线时让镜像自行收录，不发出失效的 canonical。
  if (original?.indexing !== false && original?.content?.trim()) return original;
}

function isIndexablePost(post, site) {
  return post.indexing !== false && Boolean(post.content?.trim()) && !originalPost(post, site);
}

module.exports = { originalPost, isIndexablePost };
