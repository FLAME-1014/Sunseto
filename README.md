# Sunseto

虚构的日本住宅太阳能与储能品牌 Sunseto 的滚动叙事落地页。Vite + TypeScript + Three.js，页面正文在构建时由配置生成，不开脚本也能读完全部内容。

线上地址：https://flame-1014.github.io/Sunseto/

## 命令

```bash
npm ci
npm run dev        # 本地预览
npm run check      # 类型检查 + 测试 + 构建，和合并前自动检查一致
npm run build      # 产物在 dist/
```

合并请求和推送到 `main` 时，`.github/workflows/ci.yml` 会自动跑类型检查、测试和构建；推送到 `main` 的构建通过后会发布到上面的线上地址（GitHub Pages）。构建用相对路径引用资源，放在任何子路径下都能打开。

## 改内容

- 文案、数字、导航、评价、套餐：`src/config/site.ts`。品牌名也在这里，改一处全站跟着变。
- 资源插槽（`sunseto-hero-home`、`sunseto-roof-panels`、`sunseto-battery`、`sunseto-energy-chart`、`sunseto-network`、`sunseto-story-card`、`sunseto-consultation` 等）和替代文本：`src/config/assets.ts`。

## 调试参数

- `?reduced-motion`：按减少动态效果模式打开。
- `?no-webgl`：模拟不支持 WebGL 的浏览器。

## 与参考站的对照

桌面和窄屏截图对照及差异清单见 [docs/compare/README.md](docs/compare/README.md)。
