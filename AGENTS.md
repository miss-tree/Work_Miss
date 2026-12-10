# AGENTS.md — Work_Miss 项目协作约定

## 项目定位与技术栈

- 项目：Vue 2 + Element UI / Vant 的后台管理前端（原 hello-mui 模板），仓库 `miss-tree/Work_Miss`。
- 技术栈：Vue 2.5、Vue Router 3、Vuex 3、Webpack 3、Babel 6、ESLint 风格 JS、SCSS/Sass。
- 运行要求：Node.js 18+（当前环境 Node 22/24），npm 10+。旧版原生 `node-sass` 不支持新 Node，已通过 npm alias 将 `node-sass` 指向 `sass`（dart-sass），`sass-loader@7` 无需额外配置即可使用。
- 包源：仅使用 `https://registry.npmmirror.com`（国内镜像）。禁止在锁文件中写入 `registry.npm.taobao.org` 旧地址（域名证书已过期）。
- 安全约束：`package.json` 中 `overrides` 将 `fsevents` 提升到 2.x、`tar` 提升到 8.x，避免 fsevents 1.x 捆绑的 tar 4.x 触发 CVE-2026-140239；不要随意删除。
- Node 18+ 兼容：`scripts/patch-http-deceiver.js` 通过 `postinstall` 自动修正 `http-deceiver@1.2.7` 对已移除的 `process.binding('http_parser')` 的依赖（回退到 `_http_common`），否则 `npm run dev` 会在 spdy 加载时崩溃；重装依赖后若该补丁丢失，手动执行 `node scripts/patch-http-deceiver.js`。

## 目录结构与职责

```
build/                  Webpack 构建配置与工具函数（新增构建能力优先改这里）
  build.js              生产构建入口
  check-versions.js     依赖版本检查
  utils.js              cssLoaders/styleLoaders 等可复用 loader 生成函数；sass 实现在此注入
  webpack.base.conf.js  通用配置
  webpack.dev.conf.js   开发环境配置
  webpack.prod.conf.js  生产环境配置
config/                 端口、静态资源路径、代理等环境配置
src/
  main.js               应用入口
  App.vue               根组件
  assets/               图片与全局样式
  components/           业务组件（按模块分目录，如 order/、hr/、common/ 等）
  router/               路由定义
  store/                Vuex 状态管理
static/                 无需编译的静态资源
dist/                   构建产物（勿手改）
```

## 已封装的方法 / 工具函数 / 公共组件清单

- `build/utils.js`
  - `assetsPath(path)`：按环境拼接静态资源路径。
  - `cssLoaders(options)`：生成 css/postcss/less/sass/scss/stylus 的 loader 链；sass/scss 由 `node-sass` alias（dart-sass）驱动，不要在 loader options 中塞入 `implementation` 对象（vue-loader 会 JSON.stringify 它，导致构建报错）。
  - `styleLoaders(options)`：生成独立样式文件的 webpack rule。
  - `createNotifierCallback()`：构建错误桌面通知。
  - 后续新增样式预处理器或调整 sourceMap/extract 行为，**优先修改这里**，不要在各 webpack 配置里重复写 loader 链。
- `src/components/common/`：跨业务复用组件优先放这里；业务模块组件放对应目录。
- `config/index.js`：开发/生产环境差异配置统一维护，勿在 webpack 配置中硬编码端口或路径。

## 命名、格式、接口与提交风格

- JS：2 空格缩进、单引号、语句末尾无分号（沿用仓库现有风格）；Vue 组件文件名与组件名保持一致。
- 接口请求统一走 `src/` 中已有的 axios 封装，不重复封装请求库。
- 依赖版本写在 `package.json`，锁文件 `package-lock.json` 必须随依赖变更一起提交；提交前确认锁文件内无 `registry.npm.taobao.org`。
- 安全修复：发现依赖漏洞优先升级对应包并更新锁文件；如 `tar` 相关漏洞需升级到 tar@8+ 或从依赖树中移除。
- Git 提交信息使用简洁中文或 Conventional Commits，描述清楚改动模块与原因。

## 构建 / 测试 / 运行脚本命令

```bash
npm install                 # 安装依赖（使用 npmmirror 源）
npm run dev                 # 本地开发，webpack-dev-server
npm run build               # 生产构建，输出到 dist/
```

- 本机验证命令（在仓库根目录执行）：
  - `npm install --no-audit --registry=https://registry.npmmirror.com`
  - `npm run build`（验证构建链；如 Node 版本触发 OpenSSL 兼容问题，按报错增加 `NODE_OPTIONS=--openssl-legacy-provider`）

## 核心约定

1. 新增功能先查已有实现，能复用则复用，不重复造轮子。
2. 不混用包源：锁文件只允许 npmmirror / npmjs 官方地址。
3. 不引入与现有 Webpack 3 / Babel 6 / Vue 2 体系冲突的新框架或构建工具。
4. 任何依赖升级都要同时验证 `npm install` 与 `npm run build`，并更新本文档中受影响的约定。
