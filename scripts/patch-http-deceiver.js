'use strict'
const fs = require('fs')
const path = require('path')

// webpack-dev-server@2 依赖 spdy@3 -> http-deceiver@1.2.7，后者使用
// process.binding('http_parser')，Node 18+ 已移除该内置模块。
// 这里在 install 后自动回退到 Node 内部 _http_common，保持 dev server 可启动。
const file = path.join(__dirname, '..', 'node_modules', 'http-deceiver', 'lib', 'deceiver.js')

if (!fs.existsSync(file)) {
  console.log('[patch-http-deceiver] 文件不存在，跳过')
  process.exit(0)
}

const source = fs.readFileSync(file, 'utf8')
const oldBlock = [
  "  HTTPParser = process.binding('http_parser').HTTPParser;",
  '  methods = HTTPParser.methods;',
  '',
  '  // v6',
  '  if (!methods)',
  "    methods = process.binding('http_parser').methods;"
].join('\n')

const newBlock = [
  '  var binding;',
  '  try {',
  "    binding = process.binding('http_parser');",
  '  } catch (err) {',
  "    binding = require('_http_common');",
  '  }',
  '  HTTPParser = binding.HTTPParser;',
  '  methods = HTTPParser.methods || binding.methods;'
].join('\n')

if (source.indexOf(newBlock) !== -1) {
  console.log('[patch-http-deceiver] 已打过补丁')
  process.exit(0)
}

if (source.indexOf(oldBlock) === -1) {
  console.error('[patch-http-deceiver] 未识别源码结构，跳过补丁')
  process.exit(0)
}

fs.writeFileSync(file, source.replace(oldBlock, newBlock))
console.log('[patch-http-deceiver] 已兼容 Node 18+')
