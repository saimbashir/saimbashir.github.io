export function performancePolicy(width,cores,memory){return width<740||cores<=4||memory<=4?{low:true,dpr:1,fps:24}:{low:false,dpr:1.5,fps:30}}
