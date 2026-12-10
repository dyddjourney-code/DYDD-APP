import { trails } from './arrival-map-geography';
import { trailDefinitions } from '@/lib/trails/catalog';
export const fieldNotesTrails = [
 {id:'dydd-journey',name:'DYDD Journey',courseSlug:'discover-your-divine-design',courseHref:'/journey',description:'Revisit your discoveries, private writing, and next faithful steps.'},
 ...['designid','spiritual-gifts','designpd','fruitlife-360'].map(id=>trailDefinitions.find(t=>t.id===id)!),
].map(t=>({...t,color:trails.find(p=>p.id===t.id)!.color,d:trails.find(p=>p.id===t.id)!.d}));
