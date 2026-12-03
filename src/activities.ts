import type {Listing,Offer} from './types';
import {saveAndFilter} from './redis';
export async function fetchSupplier(supplier:'A'|'B',city:string):Promise<Listing[]> {
 const base=process.env.SUPPLIER_BASE_URL || 'http://localhost:3000';
 try {
  const response=await fetch(`${base}/supplier${supplier}/hotels?city=${encodeURIComponent(city)}`,{signal:AbortSignal.timeout(5000)});
  if(!response.ok) throw new Error(`Supplier ${supplier}: HTTP ${response.status}`);
  const items=await response.json() as Listing[];
  if(!Array.isArray(items)) throw new Error('Invalid supplier response');
  console.info(`Supplier ${supplier}: ${items.length} listings for ${city}`);
  return items;
 } catch(e) {console.error(`Supplier ${supplier} failed`,e);throw e;}
}
export async function persistAndFilter(city:string,runId:string,offers:Offer[],min:number|null,max:number|null):Promise<Offer[]> {
 return saveAndFilter(`hotels:${city}:${runId}`,offers,min??undefined,max??undefined);
}
