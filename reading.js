import {evidenceA} from './evidence-a.js'
import {evidenceB} from './evidence-b.js'
import {reviews} from './reviews.js'
export const evidence={...evidenceA,...evidenceB}
export const papers={
  silk:['李明菊《上党堆锦形成自身特色的方式研究》，2020 年','摘要谈到“堆花”的立体表现和地域文化。','https://xueshu.baidu.com/usercenter/paper/show?paperid=1n6b0pw0af4u02u0ws110mb038228181'],
  shadow:['孝义皮影的纹样艺术，2015 年','摘要讨论皮影装饰纹样与民间剪纸、绘画等艺术的关系。','https://doi.org/10.2991/icemct-15.2015.36'],
  drum:['绛州鼓乐的传统与当代文化背景，2021 年','摘要介绍研究者如何结合文献与田野调查考察鼓乐传承。','https://doi.org/10.15640/ijmpa.v9n1a2'],
  paper:['广灵剪纸图形与数字化研究，2024 年','摘要讨论怎样从剪纸图像中提取和辨别形状特征。','https://doi.org/10.2478/amns-2024-2442'],
  vinegar:['山西老陈醋陈酿前后的香气，2016 年','摘要介绍了陈酿前后醋样香气成分的分析方法。','https://doi.org/10.1021/acs.jafc.6b03019'],
  lacquer:['明清平遥漆器的动植物纹样，2024 年','摘要关注漆器的装饰风格和时代背景。','https://doi.org/10.52152/heranca.v7i3.767'],
  fenjiu:['清香型白酒发酵中的微生物研究，2020 年','论文以杏花村汾酒厂的发酵样品为研究对象，记录了原料和采样方法。','https://pmc.ncbi.nlm.nih.gov/articles/PMC7564364/']
}
export function sources(game,icon){
  const ref=reviews[game.id]
  const article=papers[game.id]
  const link=(url,title)=>`<a class="jy-source" target="_blank" rel="noopener" href="${url}">${title} ${icon('ExternalLink',16)}</a>`
  return link(ref.url,ref.source)+(ref.extraUrl?link(ref.extraUrl,ref.extraSource):'')+(article?`<aside class="jy-reading"><b>延伸阅读</b>　${article[1]}${link(article[2],article[0])}</aside>`:'')
}
