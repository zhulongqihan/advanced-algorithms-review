# 高级算法期末保命复习站

这是一个面向《高级算法》期末复习的静态资料站。内容来自课程 PPT/PDF 整理出的 12 个考点 Markdown 文件，前端使用 React + Vite 构建。

## 本地运行

```bash
pnpm install
pnpm run dev
```

## 构建

```bash
pnpm run build
```

构建结果位于 `dist/`。

## 服务器部署

推荐将 `dist/` 上传到：

```text
/var/www/advanced-algorithms-review
```

Nginx 示例见 `deploy/nginx.conf`。

域名建议配置：

- `cyruszhang.online` A 记录指向 `118.31.221.81`
- `www.cyruszhang.online` A 记录指向 `118.31.221.81`

后续如果要启用 HTTPS，可以在服务器上安装 Certbot 并签发 Let's Encrypt 证书。
