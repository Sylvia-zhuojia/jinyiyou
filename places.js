import {regions} from './shanxi.js'

export function groupByPlace(games){
  const cities=regions.map(region=>({...region,games:[],districts:new Map()}))
  for(const g of games){
    const c=cities.find(c=>c.name===g.city)
    if(!c)throw Error('名录缺失地市 '+g.city)
    c.games.push(g)
    const group=g.district || c.name+'市'
    if(!c.districts.has(group))c.districts.set(group,[])
    c.districts.get(group).push(g)
  }
  return cities
}
