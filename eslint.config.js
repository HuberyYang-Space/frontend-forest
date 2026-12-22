import antfu from '@antfu/eslint-config'

export default antfu(
  {
    formatters: true,
    // 定稿内嵌完整图标数据，按原始文件摘要校验，避免格式化改写归档。
    ignores: ['docs/designs/2026-12-22/tide-garden/tide.html'],
    rules: {
      'no-console': 'off',
    },
  },
  {
    files: ['tests/*.test.mjs'],
    rules: {
      'test/no-import-node-test': 'off',
      'test/consistent-test-it': 'off',
    },
  },
)
