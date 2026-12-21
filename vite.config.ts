import { defineConfig } from 'vite-plus'

const ignorePatterns = ['.storyblok/**/*', '.claude/**/*', '.vscode/**/*', '.agents/**/*']

export default defineConfig({
  staged: {
    '*.{js,ts,vue}': 'vp check --fix --no-error-on-unmatched-pattern',
    '*.{css,json,md,toml,yml,yaml,html}': 'vp fmt --no-error-on-unmatched-pattern',
  },
  fmt: {
    semi: false,
    singleQuote: true,
    singleAttributePerLine: true,
    vueIndentScriptAndStyle: false,
    printWidth: 120,
    ignorePatterns,
  },
  lint: {
    ignorePatterns,
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      curly: ['error', 'all'],
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: '^~~?/', message: 'Use @/ (app dir) or @@/ (project root) instead of ~/ or ~~/.' }],
        },
      ],
    },
  },
})
