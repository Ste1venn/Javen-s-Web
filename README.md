# Javen 的个人网站

[打开网站](https://ste1venn.github.io/Javen-s-Web/) · [查看发布进度](https://github.com/Ste1venn/Javen-s-Web/actions/workflows/pages.yml)

## 用表单更新

1. 用 GitHub 登录 [Pages CMS](https://app.pagescms.org/)，安装时只授权 `Ste1venn/Javen-s-Web`。
2. 打开该仓库的 `main` 分支。在「首页和自我介绍」改名字、简介、GitHub 地址和关于我。
3. 在「实习项目」「作品集」或「思考」里新建、编辑或删除文章。封面建议用 16:9 的横图。新文章的「互动示例」留空即可。
4. 保存后 GitHub Actions 会自动更新网站。排序数字越小越靠前，留空排在后面。

想暂时从网站撤下作品，勾选「暂不展示」。仓库是公开的，草稿、上传文件和提交记录仍可被访问，请勿保存私密内容。

## 直接用 GitHub 更新

- [修改首页和介绍](https://github.com/Ste1venn/Javen-s-Web/edit/main/content/about.md)
- [实习项目](https://github.com/Ste1venn/Javen-s-Web/tree/main/content/cases)放案例。首页的栏目标题、时间和概述在 `content/about.md`。
- [思考](https://github.com/Ste1venn/Javen-s-Web/tree/main/content/notes)放短文。填上 `related: evaluation`，就会自动与 `evaluation.md` 双向关联。项目撤下后链接自动隐藏。案例和个人作品请用不同的文件名。
- [管理已有作品](https://github.com/Ste1venn/Javen-s-Web/tree/main/content/works)，每件作品对应一个 Markdown 文件。编辑后点 **Commit changes**，或从文件菜单选择 **Delete file** 删除。
- [上传图片](https://github.com/Ste1venn/Javen-s-Web/upload/main/uploads)，然后在封面栏填 `/uploads/文件名.webp`，后缀与图片一致。
- [新建作品](https://github.com/Ste1venn/Javen-s-Web/new/main/content/works)，文件名用 `my-project.md` 这样的格式，粘贴下面的模板。已有作品改名时，保留文件名能让详情页地址不变。

```markdown
---
title: 我的新作品
year: 2026
category: 交互设计
summary: 一句话说明这个作品解决了什么问题。
order: 2
draft: false
---

这里写作品详情，可以分段，也可以加图片和链接。
```

可选的封面和外链写在第二个 `---` 之前。正文中的图片可用 `![图片描述](/uploads/example.jpg)`。

```yaml
cover: /uploads/example.jpg
link: https://example.com
```

## 笔记与案例

在首页设置里用 `journal: four-months` 指定实习手记，留空就隐藏。其余笔记按主题各选排序最靠前的三篇，第一篇展示摘要。用 `related: metrics, identity` 可同时关联多个项目。

[全部思考](https://ste1venn.github.io/Javen-s-Web/notes/)按 `topic` 自动生成筛选项，`category` 可以写更具体的话题。搜索在浏览器里完成，多个关键词用空格分隔。正文里的二级标题会自动生成桌面阅读目录。

```markdown
---
title: 我为什么改了这个决定？
topic: 协作与决策
category: 项目复盘
order: 5
---
写下当时碰到的问题。首段会用作摘要，也可以单独填 summary。

## 改变想法的证据

这里是正文。
```

实习案例用 `status` 标进展、`outcome` 说明交付与局限。互动演示使用虚构数据，请避免上传内部截图、原始记录、真实评测数字或个人资料。演示逻辑在 `assets/demos.js`，现有 `demo` 值包括 `counts`、`history`、`evaluation`、`discovery`、`visits`、`search`、`orders`、`capacity`。去掉该字段，页面仍保留封面和正文。

## 本地预览

安装 Node.js 22+ 和 Python 3，运行 `npm ci` 和 `npm run preview`，打开 http://127.0.0.1:4173/ 。修改后执行 `npm run build` 并刷新页面。构建会重新生成 `dist/`，请直接编辑 `content/` 中的内容。
