import express from 'express';
import {Client,Connection} from '@temporalio/client';
import {randomUUID} from 'node:crypto';
import {supplierA,supplierB} from './suppliers';
import type {Offer} from './types';
const app=express();
const port=Number(process.env.PORT || 3000);
let temporal:Promise<Client>|undefined;
function getTemporal(){
 if(!temporal) temporal=Connection.connect({address:process.env.TEMPORAL_ADDRESS || 'localhost:7233'}).then(connection=>new Client({connection})).catch(e=>{temporal=undefined;throw e;});
 return temporal;
}
for(const [id,items] of [['A',supplierA],['B',supplierB]] as const){
 app.get(`/supplier${id}/hotels`,(req,res)=>{
  if(process.env[`SUPPLIER_${id}_DOWN`]==='true') return res.status(503).json({error:'Supplier unavailable'});
  const city=req.query.city;
  if(city!==undefined && typeof city!=='string') return res.status(400).json({error:'Invalid city'});
  return res.json(city?items.filter(i=>i.city===city.trim().toLowerCase()):items);
 });
}
function price(value:unknown):number|undefined{
 if(value===undefined)return undefined;
 if(typeof value!=='string'||value.trim()===''||!Number.isFinite(Number(value))||Number(value)<0)throw new Error('Prices must be non-negative finite numbers');
 return Number(value);
}
app.get('/api/hotels',async(req,res)=>{
 const raw=req.query.city;
 if(typeof raw!=='string'||!raw.trim()||raw.length>100)return res.status(400).json({error:'A valid city is required'});
 let min:number|undefined,max:number|undefined;
 try{min=price(req.query.minPrice);max=price(req.query.maxPrice);if(min!==undefined&&max!==undefined&&min>max)throw new Error('minPrice cannot exceed maxPrice');}
 catch(e){return res.status(400).json({error:(e as Error).message});}
 try{
 const client=await getTemporal();
 const offers=await client.workflow.execute('hotelWorkflow',{taskQueue:'hotel-offers',workflowId:`hotel-${randomUUID()}`,args:[raw.trim().toLowerCase(),min??null,max??null],workflowExecutionTimeout:'60 seconds'}) as Offer[];
 return res.json(offers);
 }catch(e){console.error('Hotel search failed',e);return res.status(503).json({error:'Hotel search temporarily unavailable'});}
});
app.get('/health',async(_req,res)=>{
 const base=process.env.SUPPLIER_BASE_URL || `http://localhost:${port}`;
 const check=async(id:string)=>{try{return (await fetch(`${base}/supplier${id}/hotels`,{signal:AbortSignal.timeout(3000)})).ok?'up':'down';}catch{return 'down';}};
 const [a,b]=await Promise.all([check('A'),check('B')]);
 return res.status(a==='up'&&b==='up'?200:503).json({status:a==='up'&&b==='up'?'healthy':'degraded',suppliers:{'Supplier A':a,'Supplier B':b}});
});
app.listen(port,'0.0.0.0',()=>console.info(`Hotel API listening on ${port}`));
