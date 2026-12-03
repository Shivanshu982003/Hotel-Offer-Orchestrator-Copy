import {proxyActivities,workflowInfo,log,ApplicationFailure} from '@temporalio/workflow';
import type * as activities from './activities';
import {bestOffers} from './compare';
const {fetchSupplier,persistAndFilter}=proxyActivities<typeof activities>({startToCloseTimeout:'10 seconds',retry:{maximumAttempts:2}});
export async function hotelWorkflow(city:string,min:number|null,max:number|null) {
 const [a,b]=await Promise.allSettled([fetchSupplier('A',city),fetchSupplier('B',city)]);
 if(a.status==='rejected' && b.status==='rejected') throw ApplicationFailure.nonRetryable('Both suppliers unavailable');
 if(a.status==='rejected'||b.status==='rejected') log.warn('Returning available supplier offers',{city});
 const offers=bestOffers(a.status==='fulfilled'?a.value:[],b.status==='fulfilled'?b.value:[]);
 return persistAndFilter(city,workflowInfo().runId,offers,min,max);
}
