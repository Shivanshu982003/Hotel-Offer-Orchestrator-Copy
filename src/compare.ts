import type { Listing, Offer, Supplier } from './types';
export function bestOffers(a: Listing[], b: Listing[]): Offer[] {
  const best = new Map<string, Offer>();
  const add = (items:Listing[], supplier:Supplier) => {
    for (const {name,price,commissionPct} of items) {
      const key = name.trim().toLowerCase();
      const existing = best.get(key);
      if (!existing || price < existing.price) best.set(key,{name,price,supplier,commissionPct});
    }
  };
  add(a,'Supplier A'); add(b,'Supplier B');
  return [...best.values()].sort((x,y)=>x.price-y.price || (x.name < y.name ? -1 : x.name > y.name ? 1 : 0));
}
