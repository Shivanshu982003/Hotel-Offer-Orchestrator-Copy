const test=require('node:test');
const assert=require('node:assert/strict');
const {bestOffers}=require('../dist/compare');
const {supplierA,supplierB}=require('../dist/suppliers');
test('Delhi: cheapest offer per hotel, including unique hotels',()=>{
 const result=bestOffers(supplierA.filter(x=>x.city==='delhi'),supplierB.filter(x=>x.city==='delhi'));
 assert.deepEqual(result.map(x=>[x.name,x.price,x.supplier]),[['Royal Palace',4500,'Supplier A'],['Holtin',5340,'Supplier B'],['Radison',5900,'Supplier A'],['Taj',7500,'Supplier B']]);
 assert.equal(result[1].commissionPct,20);
});
test('empty inputs',()=>assert.deepEqual(bestOffers([],[]),[]));
test('single supplier',()=>assert.equal(bestOffers(supplierA,[]).length,4));
test('case insensitive name and deterministic tie',()=>{
 const a=supplierA[0]; assert.equal(bestOffers([a],[{...a,name:' holtin '}])[0].supplier,'Supplier A');
});
