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

推荐将 `dist/` 上传到独立静态目录：

```text
/var/www/advanced-algorithms-review
```

Nginx 示例见 `deploy/nginx.conf`。

第一次配置阿里云 ECS 时，可以把 `deploy/server-bootstrap.sh` 复制到服务器并执行：

```bash
chmod +x server-bootstrap.sh
./server-bootstrap.sh
```

之后推荐使用 GitHub Actions 自动部署。需要在 GitHub 仓库的 `Settings -> Secrets and variables -> Actions` 添加：

- `ECS_HOST`：`118.31.221.81`
- `ECS_USER`：通常是 `root`，或你创建的部署用户
- `ECS_PORT`：通常是 `22`
- `ECS_SSH_KEY`：能登录服务器的 SSH 私钥

配置完成后，每次推送 `main` 分支都会自动构建并发布到 `/var/www/advanced-algorithms-review`。

域名建议配置为独立子域名，不占用博客主域名：

- `algo.cyruszhang.online` A 记录指向 `118.31.221.81`

服务器已有博客和小程序服务时，不要改 `cyruszhang.online`、`www.cyruszhang.online`、`blog.cyruszhang.online`、`api.cyruszhang.online` 或 Docker 容器。复习站只使用 `algo.cyruszhang.online` 和 `/var/www/advanced-algorithms-review`。

HTTPS 证书应签发到：

```text
/etc/nginx/ssl/algo.cyruszhang.online/fullchain.pem
/etc/nginx/ssl/algo.cyruszhang.online/privkey.pem
```
