const limits = new Map<string,{count:number,time:number}>();
const WINDOW = 60000; // 1 minute
const LIMIT = 30;

export function rateLimit(ip:string):boolean{
  const now=Date.now();
  const item=limits.get(ip)||{count:0,time:now};
  if(now-item.time>WINDOW){item.count=0;item.time=now;}
  item.count+=1;limits.set(ip,item);
  return item.count<=LIMIT;
}
