const groups=[
 ['stage','#1e5263','#d6ece9','晋剧 蒲剧 jinju puju shadow lion parasol bloom'],
 ['music','#723e30','#faedd4','drum sheng power suona cymbals'],
 ['fabric','#7d3858','#f8e5e7','sx14226 silk tiger embroidery luchou'],
 ['paper','#215c54','#e1eee2','sx15106 sx23787 paper print lantern'],
 ['kiln','#294878','#e4ebf7','sx14559 bayi blackglaze glass liuli'],
 ['wood','#6a4828','#f5ebd9','sx14551 sx23555 cart tower lacquer iron copper'],
 ['food','#4d5e2a','#f2efd6','vinegar bun dough fenjiu noodles']
]
export function theme(g){
  const [name,ink,tint]=groups.find(row=>row[3].split(' ').includes(g.id))||groups[0]
  return `class="folio motif-${name}" style="--dye:${ink};--wash:${tint}"`
}
export function headline(g,l,art,text){
  return `<header class="folio-band"><div>${art(g)}</div><section><small>${g.place||g.city}　/　第 ${l} 关</small><strong>${text}</strong></section></header>`
}
