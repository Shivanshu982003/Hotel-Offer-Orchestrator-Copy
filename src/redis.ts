import {createClient} from 'redis';
import type {Offer} from './types';
const redis=createClient({url:process.env.REDIS_URL || 'redis://localhost:6379'});
redis.on('error',e=>console.error('Redis:',e.message));
let connecting: Promise<unknown> | undefined;
async function client() {
 if(!connecting) connecting=redis.connect().catch(e=>{connecting=undefined;throw e;});
 await connecting;
 return redis;
}
export async function saveAndFilter(key:string, offers:Offer[], min?:number,max?:number):Promise<Offer[]> {
 const redis=await client();
 const tx=redis.multi().del(key);
 if(offers.length) tx.zAdd(key,offers.map(o=>({score:o.price,value:JSON.stringify(o)}))).expire(key,3600);
 await tx.exec();
 const rows=await redis.zRangeByScore(key,min ?? '-inf',max ?? '+inf');
 return rows.map(row=>JSON.parse(row) as Offer);
}
