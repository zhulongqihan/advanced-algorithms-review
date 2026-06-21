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

域名建议配置：

- `cyruszhang.online` A 记录指向 `118.31.221.81`
- `www.cyruszhang.online` A 记录指向 `118.31.221.81`

后续如果要启用 HTTPS，可以在服务器上安装 Certbot 并签发 Let's Encrypt 证书。
