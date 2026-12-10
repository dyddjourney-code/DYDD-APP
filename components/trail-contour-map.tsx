import styles from './trail-contour-map.module.css';
type Trail = 'journey' | 'designpd' | 'designid';
type Stop = readonly [number,number,string,string];
/** Traced native artwork coordinates, normalized to 1200 × 400.
 * Optional module targets share the curriculum eligibility and navigation owners. */
const maps:Record<Trail,{title:string;description:string;stops:readonly Stop[]}>={
 journey:{title:'Discover Your Divine Design',description:'From the Ranger Station, descend to the bridge, then climb the western jungle and mountain trail to Journey summit. Expedition is the taller peak beyond, not a stop on this route.',stops:[[54,226,'Classroom','600 ft'],[214,229,'Field Kit','600 ft'],[390,274,'Bridge','250 ft'],[521,239,'Jungle trail','950 ft'],[672,201,'First viewpoint','1,500 ft'],[820,174,'Mountain bend','2,200 ft'],[972,157,'Final climb','2,700 ft'],[1117,139,'Journey summit','3,200 ft']]},
 designpd:{title:'DesignPD',description:'The shared classroom, Field Kit and bridge approach lead to the local 1,000-foot high point, then two winding descent corners and Waypoint at 750 feet. Journey and Expedition remain much higher beyond.',stops:[[109,187,'Classroom','600 ft'],[237,202,'Field Kit','600 ft'],[401,291,'Bridge','250 ft'],[518,223,'Jungle ascent',''],[658,172,'Local high point','1,000 ft'],[798,216,'Applications bend',''],[924,275,'Alignment bend',''],[1096,299,'Waypoint','750 ft']]},
 designid:{title:'DesignID',description:'A short bank approach from the 600-foot classroom reaches the 400-foot river launch. Eight river places descend gently through the bridge and Camp Circles to the 100-foot exit; there are no mountain-sized drops.',stops:[[116,138,"Classroom","600 ft"],[174,181,"River launch","400 ft"],[326,209,"Report overview","360 ft"],[475,186,"First river bend","320 ft"],[601,211,"Under the bridge","250 ft"],[743,230,"Calm reach","230 ft"],[893,236,"Camp Circles","200 ft"],[1025,258,"Whitewater","160 ft"],[1152,246,"River exit","100 ft"]]},
};
export function TrailContourMap({trail, modules, activeModule, onSelect}:{trail:Trail;modules?:readonly {title:string;available:boolean;completed?:boolean;stopIndex?:number}[];activeModule?:number;onSelect?:(index:number)=>void}){
 const map=maps[trail];
 return <figure className={styles.figure}>
  <div className={styles.viewport} tabIndex={0} role="region" aria-label={`${map.title} topographic progression map; scroll horizontally to explore`}>
   <svg className={styles.art} viewBox="0 0 1200 400" role={onSelect ? "group" : "img"} aria-label={map.description}>
    <image href={`/brand/trail-world/${trail}-contour-map.webp`} width="1200" height="400" />
    {(modules ? modules.map((target,i)=>map.stops[target.stopIndex ?? i] ?? map.stops[Math.min(i,map.stops.length-1)]) : map.stops).map(([x,y,name,elevation],i)=>{const labelX=Math.max(78,Math.min(1122,x));const labelY=trail==='designid'&&i===0?y-60:y+22;const target=modules?.[i];const title=(target?.title ?? name).replace(/^Module\s+\d+:\s*/i, "");const lines=title.split(" ").reduce<string[]>((rows,word)=>{const last=rows.length-1;if(last>=0 && rows[last].length+word.length<23)rows[last]+=" "+word;else rows.push(word);return rows;},[]);return <g key={name} role={target && onSelect ? "button" : undefined} tabIndex={target && onSelect && target.available ? 0 : undefined} aria-label={target ? `${target.title}. ${target.completed ? "Completed" : target.available ? "Ready" : "Locked"}` : undefined} aria-disabled={target && onSelect ? !target.available : undefined} aria-current={target && i===activeModule ? "step" : undefined} className={target && onSelect ? styles.target : undefined} onClick={() => {if(target?.available)onSelect?.(i);}} onKeyDown={e => {if(target?.available && (e.key==="Enter" || e.key===" ")){e.preventDefault();onSelect?.(i);}}}>
     {target && onSelect && <circle cx={x} cy={y} r="26" fill="transparent" data-map-spot-hit />}
     <circle cx={x} cy={y} r="13.8" fill="#f4efcf" stroke="#8d8855" strokeWidth="1"/>
     <text x={x} y={y+4.6} textAnchor="middle" className={styles.number}>{target?.completed?"✓":i+1}</text>
     <rect x={labelX-78} y={labelY} width="156" height={lines.length*14+(elevation?24:10)} rx="3" fill="#f5efcf" fillOpacity=".94"/>
     <text x={labelX} y={labelY+15} textAnchor="middle" className={styles.name} style={{fontSize:11}}>{lines.map((line,index)=><tspan key={index} x={labelX} dy={index?14:0}>{line}</tspan>)}</text>
     {elevation&&<text x={labelX} y={labelY+lines.length*14+17} textAnchor="middle" className={styles.elevation}>{elevation}</text>}
    </g>})}
    {trail==='journey'&&<text x="1050" y="30" className={styles.context}>Expedition · 4,400 ft</text>}
    {trail==='designpd'&&<><text x="385" y="30" className={styles.context}>Journey · 3,200 ft</text><text x="820" y="23" className={styles.context}>Expedition · 4,400 ft</text></>}
   </svg>
  </div>
  <figcaption>Follow the numbered places in course order. Scroll the map to explore.<small>Illustrative terrain · elevations in feet above sea level</small></figcaption>
 </figure>;
}
