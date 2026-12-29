import {useEffect,useState} from 'react'

async function api(path,method='GET',body){
  const s=JSON.parse(sessionStorage.getItem('s')||'null')
  const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',...(s&&{Authorization:'Bearer '+s.token})},body:body&&JSON.stringify(body)})
  const d=await r.json().catch(()=>({}))
  if(r.status===401&&s){sessionStorage.clear();location.reload()}
  if(!r.ok) throw Error(d.message||'Service unavailable. Check that the backend is running.')
  return d
}
function useData(path){
  const [d,set]=useState(null),[n,bump]=useState(0)
  useEffect(()=>{api(path).then(set).catch(e=>alert(e.message))},[path,n])
  return [d,()=>bump(x=>x+1)]
}
// field: [key, label, type or options, required]
function Form({fields,initial={},onSave,button}){
  const [v,set]=useState(initial),[msg,setMsg]=useState('')
  const submit=async e=>{e.preventDefault();setMsg('');try{await onSave(v);setMsg('Saved')}catch(x){setMsg(x.message)}}
  return <form onSubmit={submit}>{fields.map(([k,l,t='text',req=true])=>{
    const p={required:req,value:v[k]??'',onChange:e=>set({...v,[k]:e.target.value})}
    return <label key={k}>{l}{Array.isArray(t)?<select {...p}><option value="">Select</option>{t.map(o=>{const [val,text]=Array.isArray(o)?o:[o,o];return <option key={val} value={val}>{text}</option>})}</select>:<input type={t} step="any" min={t==='number'?0:undefined} {...p}/>}</label>})}
    <button>{button}</button><span role="status">{msg}</span></form>
}
const Table=({head,rows})=>rows.length?<div className="scroll"><table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>:<p className="empty">Nothing here yet.</p>
const Badge=({s})=><span className={'badge '+s}>{s}</span>

function Profile(){
  const [p]=useData('students/me')
  if(!p) return null
  return <><p className="hero">Your CGPA <b>{p.cgpa||'–'}</b></p><Form button="Save profile" initial={p} onSave={async v=>{const r=await api('students/me','PUT',v);p.cgpa=r.cgpa}} fields={[
    ['rollNo','Roll number'],['branch','Branch',['CSE','IT','ECE','EEE','MECH','CIVIL']],['gradYear','Graduation year','number'],['phone','Phone','tel'],
    ['semesterGpas','Semester GPAs (e.g. 8.2, 8.5)'],['backlogs','Active backlogs','number'],['tenth','10th %','number'],['twelfth','12th %','number'],['skills','Skills','text',false],['resumeUrl','Resume link','url',false]]}/></>
}
function Students(){
  const [d]=useData('students')
  return <Table head={['Name','Roll no','Branch','CGPA','Backlogs','Batch','Resume']} rows={(d||[]).map(s=>[s.name,s.rollNo,s.branch,s.cgpa,s.backlogs,s.gradYear,/^https?:/i.test(s.resumeUrl)?<a href={s.resumeUrl} target="_blank" rel="noreferrer">View</a>:''])}/>
}
function Companies({role}){
  const [d,reload]=useData('companies')
  return <><Form button="Register company" onSave={async v=>{await api('companies','POST',v);reload()}} fields={[['name','Company name'],['industry','Industry'],['location','Location'],['website','Website','url',false]]}/>
    <Table head={['Company','Industry','Location','Status']} rows={(d||[]).map(c=>[c.name,c.industry,c.location,c.approved?<Badge s="APPROVED"/>:role==='OFFICER'?<button onClick={()=>api(`companies/${c.id}/approve`,'PUT').then(reload)}>Approve</button>:<Badge s="PENDING"/>])}/></>
}
function Drives({role}){
  const [d,reload]=useData('drives'),[cos]=useData('companies'),[rules,reRules]=useData('eligibility'),[mine,reMine]=useData('applications')
  const rule=id=>rules?.find(x=>x.driveId===id)
  const apply=id=>api('applications/'+id,'POST').then(()=>{alert('Application sent');reMine()}).catch(e=>alert(e.message))
  return <>
    {role!=='STUDENT'&&<><h3>New placement drive</h3><Form button="Create drive" onSave={async v=>{await api('drives','POST',v);reload()}} fields={[
      ['companyId','Company',(cos||[]).filter(c=>c.approved).map(c=>[c.id,c.name])],['title','Job role'],['packageLpa','Package (LPA)','number'],['location','Location'],['driveDate','Drive date','date'],['deadline','Apply by','date']]}/></>}
    {role==='OFFICER'&&<><h3>Eligibility criteria</h3><Form button="Save criteria" onSave={async v=>{await api('eligibility','POST',v);reRules()}} fields={[
      ['driveId','Drive',(d||[]).map(x=>[x.id,x.companyName+', '+x.title])],['minCgpa','Minimum CGPA','number'],['maxBacklogs','Maximum backlogs','number'],['gradYear','Batch (0 for any)','number'],['branches','Branches, e.g. CSE,IT (blank for all)','text',false]]}/></>}
    <div className="cards">{(d||[]).map(x=>{const r=rule(x.id),done=mine?.some(a=>a.driveId===x.id);return <article key={x.id}>
      <strong>{x.packageLpa}<small> LPA</small></strong><h3>{x.companyName}</h3><p>{x.title}, {x.location}</p><p>Drive {x.driveDate}. Apply by {x.deadline}.</p>
      <p>{r?`CGPA ${r.minCgpa}+, up to ${r.maxBacklogs} backlogs, ${r.branches||'all branches'}`:'Criteria pending'}</p>
      {role==='STUDENT'&&<button disabled={done} onClick={()=>apply(x.id)}>{done?'Applied':'Apply now'}</button>}</article>})}</div>
    {d?.length===0&&<p className="empty">No drives yet.</p>}</>
}
function Applications({role}){
  const [d,reload]=useData('applications'),[edit,setEdit]=useState(null)
  return <>{edit&&<><h3>{edit.studentName}, {edit.companyName}</h3><Form key={edit.id} button="Save result" initial={edit} onSave={async v=>{await api('applications/'+edit.id,'PUT',v);setEdit(null);reload()}} fields={[
      ['aptitude','Aptitude score (of 100)','number',false],['technical','Technical score (of 100)','number',false],['interviewAt','Interview date and time','datetime-local',false],['venue','Venue or meeting link','text',false],['status','Status',['APPLIED','SHORTLISTED','INTERVIEW','SELECTED','REJECTED']]]}/></>}
    <Table head={['Student','Company','Role','Aptitude','Technical','Interview','Venue','Status',...(role==='STUDENT'?[]:[''])]} rows={(d||[]).map(a=>[a.studentName,a.companyName,a.title,a.aptitude??'–',a.technical??'–',a.interviewAt?.replace('T',' ')||'–',a.venue||'–',<Badge s={a.status}/>,...(role==='STUDENT'?[]:[<button onClick={()=>setEdit(a)}>Update</button>])])}/></>
}
function Analytics(){
  const [a]=useData('applications'),[s]=useData('students')
  if(!a||!s) return null
  const sel=a.filter(x=>x.status==='SELECTED'),placed=new Set(sel.map(x=>x.studentId)),best={}
  sel.forEach(x=>best[x.studentId]=Math.max(best[x.studentId]||0,x.packageLpa))
  const pk=Object.values(best)
  const count=(list,key)=>Object.entries(list.reduce((m,x)=>({...m,[x[key]||'Unknown']:(m[x[key]||'Unknown']||0)+1}),{}))
  const Bars=({title,data})=><section><h3>{title}</h3>{data.length?data.map(([k,n])=><div className="bar" key={k}><span>{k}</span><i style={{width:n/Math.max(...data.map(x=>x[1]))*60+'%'}}/><b>{n}</b></div>):<p className="empty">No data yet.</p>}</section>
  return <><div className="stats">{[['Students',s.length],['Placed',placed.size],['Placement rate',(s.length?Math.round(placed.size/s.length*100):0)+'%'],['Highest LPA',Math.max(0,...pk)],['Average LPA',pk.length?(pk.reduce((x,y)=>x+y)/pk.length).toFixed(1):0]].map(([l,v])=><div key={l}><b>{v}</b>{l}</div>)}</div>
    <Bars title="Offers by branch" data={count(sel,'branch')}/><Bars title="Offers by company" data={count(sel,'companyName')}/><Bars title="Applications by status" data={count(a,'status')}/></>
}
function Alerts(){
  const [d]=useData('notifications')
  return <Table head={['When','Message']} rows={(d||[]).map(n=>[n.at.slice(0,16).replace('T',' '),n.message])}/>
}
function Auth({done}){
  const [reg,setReg]=useState(false)
  return <main className="auth"><div className="pitch"><h1>Every offer letter starts here.</h1><p>CampusHire connects students, recruiters and your Training and Placement Officer.</p><img src="/campus.svg" alt="Graduates celebrating outside a university building"/></div>
    <div className="panel"><h2>{reg?'Create account':'Sign in'}</h2><Form key={String(reg)} button={reg?'Create account':'Sign in'} onSave={async v=>done(await api('auth/'+(reg?'register':'login'),'POST',v))} fields={[...(reg?[['name','Full name'],['role','I am a',[['STUDENT','Student'],['RECRUITER','Recruiter'],['OFFICER','TPO (Training and Placement Officer)']]],['code','TPO access code (only for TPO)','password',false]]:[]),['email','Email','email'],['password','Password','password']]}/>
    <button className="link" onClick={()=>setReg(!reg)}>{reg?'I already have an account':'Create a new account'}</button></div></main>
}
const MENU={STUDENT:['Profile','Drives','Applications','Alerts'],OFFICER:['Analytics','Students','Companies','Drives','Applications'],RECRUITER:['Companies','Drives','Applications']}
const VIEWS={Profile,Students,Companies,Drives,Applications,Analytics,Alerts}
export default function App(){
  const [s,setS]=useState(()=>JSON.parse(sessionStorage.getItem('s')||'null')),[tab,setTab]=useState()
  if(!s) return <Auth done={x=>{sessionStorage.setItem('s',JSON.stringify(x));setS(x)}}/>
  const t=tab||MENU[s.role][0],View=VIEWS[t]
  return <div className="shell"><nav><h2>CampusHire</h2>{MENU[s.role].map(m=><button key={m} className={m===t?'on':''} onClick={()=>setTab(m)}>{m}</button>)}<p>{s.name}</p><button onClick={()=>{sessionStorage.clear();setS(null);setTab()}}>Sign out</button></nav>
    <main><h1>{t}</h1><View key={t} role={s.role}/></main></div>
}
