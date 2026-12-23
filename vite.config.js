import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'local-fonts',
      enforce: 'pre',
      transform(source, id) {
        if (id.includes('/@fontsource/') && id.endsWith('.css')) {
          return source.replace(/, url\([^)]*\.woff\) format\('woff'\)/g, '')
        }
      }
    },
    viteSingleFile(),
    {
      name: 'bundle-licenses',
      enforce: 'post',
      transformIndexHtml(html) {
        const licenses = ['three','lucide','@fontsource/ma-shan-zheng','@fontsource/noto-serif-sc']
          .map(pkg=>pkg+'\n'+readFileSync('node_modules/'+pkg+'/LICENSE','utf8')).join('\n')
        return html.replace('</body>', '<!--\n'+licenses.replaceAll('--','—')+'\n-->\n</body>')
      }
    }
  ]
})
