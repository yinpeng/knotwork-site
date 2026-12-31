# Knotwork 站点

独立的中文静态站点。双击 [docs/index.html](docs/index.html) 即可预览，无需安装依赖或连接网络。也可在项目根目录运行以下命令，访问 http://127.0.0.1:4173/ 。

~~~sh
python3 -m http.server --bind 127.0.0.1 --directory docs 4173
~~~

- docs/index.html 包含首页与交付示例入口，示例的步骤和命令在 docs/site.js 中。
- docs/guide.html 包含本地上手、命令速查及版本说明。随 CLI 变更核对命令，发布后再补充经过验证的版本链接及校验值。
- docs/style.css、docs/mark.svg、docs/stack.svg 是共享样式和原创插画。

## 在线安装与升级

官网 https://yinpeng.github.io/knotwork-site/ 提供 macOS ARM64 与 Linux x86_64 开发预览版。安装前请阅读 [预览版许可](docs/PREVIEW.txt)。

~~~sh
curl -fsSL https://yinpeng.github.io/knotwork-site/install.sh | sh
~~~

升级前请结束交付并关闭工作台。重复运行同一命令即可升级本站安装的版本，同版本直接退出。保留旧版目录及其他来源的安装。

仅使用 docs/ 下的静态文件部署。构建产物与校验清单见 GitHub Releases。更新版本时同时核对安装脚本中的摘要、平台和指南中的下载入口。

## 版权与许可

Copyright © 2026 Authine。本站 HTML 结构、样式、JavaScript 和安装脚本采用 [MIT 许可](LICENSE)。页面文案、使用指南、标志和插画保留权利。Knotwork 软件包按各版本随附的许可使用。详见[版权与许可页面](docs/legal.html)。
