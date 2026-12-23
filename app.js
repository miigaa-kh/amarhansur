const main=document.querySelector('main'),btn=(t,f,c='')=>`<button class="${c}" onclick="${f}">${t}</button>`,stack=x=>'<div class="stack">'+x+'</div>'
const qs=[
['Насны бүлгээ сонгоно уу','18–24 нас','25–34 нас','35–44 нас','45+ нас'],
['Англи хэлийг юунд түлхүү ашиглах вэ?','Өдөр тутмын яриа','Аялал','Ажил, бизнес','Суралцах'],
['Өдөрт хэдэн минут хичээллэх вэ?','5 минут','10 минут','15 минут'],
['I ___ from Mongolia.','am','is','are',0,'“I” төлөөний үгтэй “am” хэрэглэнэ. Би Монголоос ирсэн.'],
['She ___ coffee every morning.','drink','drinks','drinking',1,'Өдөр бүр давтагддаг үйлдлийг хэлэхэд she, he, it-ийн дараах үйл үгэнд ихэвчлэн -s залгана.'],
['We ___ to the park yesterday.','go','gone','went',2,'Yesterday нь өнгөрсөн цагийг заана. Go үйл үгийн өнгөрсөн хэлбэр нь went.'],
['I have lived here ___ 2020.','for','since','during',1,'Эхэлсэн цэгийг since, үргэлжилсэн хугацааг for гэж илэрхийлнэ.'],
['If I ___ more time, I would travel.','had','have','will have',0,'Одоогийн төсөөлсөн нөхцөлд if-ийн дараа өнгөрсөн цагийн хэлбэр, үр дүнд would хэрэглэнэ.']]
let saved=JSON.parse(localStorage.getItem('lingo1')||'null'),a=[],step=0
function show(html){stopMic();main.className="";main.innerHTML=html;window.scrollTo(0,0)}
function quiz(n=0){
step=n;unlocked=false;let [title,...opts]=qs[n]
if(!n)return show(`<label>◷　3 минутын сорил</label><h1>Англи хэлний <em>түвшнээ</em> мэдээрэй</h1><p>Таны зорилго, түвшинд тохирсон сургалтын төлөвлөгөө гаргая.</p><h3>${title}</h3><div class="grid">${opts.map((t,i)=>btn(`<i style="background-position:${i%2*100}% ${i>1?100:0}%"></i><span>${t}<u>→</u></span>`, 'pick('+i+')')).join('')}</div><small>Сорил үнэгүй · Бүртгэл шаардлагагүй</small>${saved?btn('Буцах','prices()','back'):''}`)
show(btn('← Буцах','quiz(step-1)','back')+`<progress value="${n+1}" max="8"></progress> ${n+1}/8<p>${n<3?'Таны зорилго':'Хоосон зайд тохирох үгийг сонгоорой.'}</p><h1>${title}</h1>`+stack(opts.slice(0,n<3?4:3).map((t,i)=>btn(t,'pick('+i+')')).join('')+(n>=3?btn('Мэдэхгүй','pick(-1)','back'):'')))
}
async function pick(i){a[step]=i;if(step<7)return quiz(step+1)
if(me.anonymous){sessionStorage.setItem('guestQuiz',JSON.stringify(a));saved={a:[...a],done:{},practice:{}};return prices()}
saved={a:[...a],done:saved?.done||guest,practice:saved?.practice||{}};localStorage.setItem('lingo1',JSON.stringify(saved));show('<p>Сорил хадгалж байна…</p>');try{await api('quiz',{a:saved.a});prices()}catch{show(btn('Дахин оролдох','location.reload()'))}}
let topics=[],expiry=0
let level=0,id,idx,round,seq
function plan(){if(!unlocked||expiry<=Date.now())return prices(); browsing=false;
localStorage.setItem('lingo1',JSON.stringify(saved))
let x=saved.a,g=x[1],score=x.slice(3).filter((v,i)=>v===qs[i+3][4]).length
level=score<2?0:score<4?1:2
let order=topics.map((_,j)=>j).sort((i,j)=>Number(j%4===g)-Number(i%4===g))
show(`<label>Сорил · ${score}/5 зөв</label><h1>Миний төлөвлөгөө</h1><p>${qs[1][g+1]} · Өдөрт ${qs[2][x[2]+1]}<br>Санал болгох түвшин — ${['A1 · Анхан','A2 · Суурь','B1 · Дунд'][level]}</p><small>5 асуултад үндэслэсэн урьдчилсан үнэлгээ</small>`+summary(order)+stack(btn('Ярианы дасгал · '+Object.keys(saved.practice||{}).length+'/96','practice('+order[0]+')','go')+btn('Бүх хичээлийг үзэх' ,'catalog()','go')+'<small>'+(preview?'Админы үзлэг дуусах хугацаа — ':'Эрх дуусах хугацаа — ')+''+new Date(expiry).toLocaleString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})+'</small>'+btn('Сорилын тайлбар харах','review()')+order.map((j,k)=>btn(`${saved.done[j]?'✓ ':''}${Math.floor(k/(x[2]+1))+1}-р өдөр · ${topics[j][0]}　→`,'start('+j+')',j===order.find(v=>!saved.done[v])?'go':'')).join(''))+btn('Сорил дахин өгөх','quiz()','back'))
}
function review(){if(!unlocked||expiry<=Date.now())return prices();show(btn('← Төлөвлөгөө','plan()')+qs.slice(3).map(([q,...o],k)=>`<article><h3>${q.replace('___',o[o[3]])}</h3>Таны хариулт — ${o[saved.a[k+3]]||'Мэдэхгүй'}<p>${o[4]}</p></article>`).join('')+btn('Буцах','plan()'))}
function start(j){if(!unlocked||expiry<=Date.now())return prices();id=j;idx=round=0;seq=topics[j].slice(1).map(v=>v.split('|'));seq.push(...seq.splice(0,level));lesson()}
function lesson(){if(!unlocked||expiry<=Date.now())return prices();
let [en,mn]=seq[idx]
show(btn(browsing?"← Бүх хичээл":"← Төлөвлөгөө",browsing?"catalog()":"plan()","back")+`<p>${topics[id][0]} · ${idx+1}/3</p><label>${round?'Зөв орчуулгыг сонгоорой':'Сонсоод дагаж хэлээрэй'}</label><h2>${en}</h2>`+btn('▷　Сонсох','listen()')+'<div id="audio"></div>'+ (round?stack(seq.map((_,k)=>(k+shift)%3).map(j=>btn(seq[j][1],'answer('+j+')')).join('')):`<article>${mn}<br><br>${btn('Ярьж давтах','practice(id,'+topics[id].slice(1).findIndex(v=>v.split('|')[0]===en)+')')}</article>`+btn(idx===2?'Дасгалаа эхлэх':'Дараах өгүүлбэр →','advance()','go'))+'<div id="msg"></div>')
}
let shift=0
function advance(){if(++idx===3){idx=0;if(round){if(saved){saved.done[id]=true;syncItem(id);localStorage.setItem("lingo1",JSON.stringify(saved))}else{guest[id]=true;localStorage.setItem("guestDone",JSON.stringify(guest))}return browsing?catalog():plan()}round=1}shift=Math.floor(Math.random()*3);lesson()}
function answer(j){if(j===idx)return advance();document.querySelector('#msg').textContent='Энэ нь “'+seq[j][0]+'” гэсэн утгатай. Дахин оролдоорой.'}
function listen(){let error=()=>document.querySelector('#audio').textContent='Энэ төхөөрөмж дээр англи дуудлага тоглуулах боломжгүй байна.'
try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(seq[idx][0]);u.lang='en-US';u.rate=[.75,.85,1][level];u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))error()};speechSynthesis.speak(u)}catch{error()}}
let browsing=false,guest=JSON.parse(localStorage.getItem('guestDone')||'{}')
function catalog(){if(!unlocked||expiry<=Date.now())return prices();
 browsing=true
 const done=saved?.done||guest
 show(btn(saved?'← Миний төлөвлөгөө':'← Сорил өгөх','plan()','back')+
 '<h1>Бүх хичээл</h1><p>32 сэдэв · 96 өгүүлбэр · '+Object.keys(done).length+'/32 дууссан</p><section>'+
 topics.map(([name,...lines],i)=>`<div class="unit"><b>${String(i+1).padStart(2,'0')}　${done[i]?'✓ Дууссан':''}</b><h2>${name}</h2>${lines.map(line=>{let [en,mn]=line.split('|');return '<div class="phrase">'+en+'<br><small>'+mn+'</small></div>'}).join('')}${btn('Сонсох, дасгал хийх →','start('+i+')','go')}</div>`).join('')+'</section>')
}
let unlocked=false,selected=0
const packs=[['3 сарын эрх','19,900','6,633']]
function valid(){return Array.isArray(saved?.a)&&saved.a.length===8&&Array.from(saved.a).every((v,i)=>Number.isInteger(v)&&v>=(i<3?0:-1)&&v<=(i<2?3:2))}
function prices(){
 unlocked=false
 if(!valid()){saved=null;return quiz()}
 const score=saved.a.slice(3).filter((v,i)=>v===qs[i+3][4]).length
 level=score<2?0:score<4?1:2
 show(`<label>Сорил дууслаа · ${score}/5 зөв</label><h1>Сургалтаа эхлүүлээрэй</h1><p>Санал болгох түвшин <b>${['A1','A2','B1'][level]}</b> · Өдөрт ${qs[2][saved.a[2]+1]}</p>`+
 stack(packs.map(([term,total,rate],i)=>`<button class="tier" aria-pressed="${i===selected}" onclick="selectPack(${i})"><div>${term}<small>Сард ≈ ${rate}₮</small></div><b>${total}₮　<em>${selected===i?'●':'○'}</em></b></button>`).join('')+
 '<small>Нэг удаагийн төлбөр. Автоматаар сунгагдахгүй. Төлснөөр <a href="terms.html">үйлчилгээний нөхцөл</a> болон <a href="refund.html">буцаалтын журмыг</a> зөвшөөрнө.</small><button class="go" id="pay" disabled onclick="orderNow()">QPay-аар төлөх</button><div id="notice" role="status"></div><div id="bill"></div>'+(me.admin?btn('Админ · Хичээл урьдчилан үзэх','requestPayment(\'preview\')'):'') )+btn('Сорил дахин өгөх','quiz()','back'))
 main.className='prices'
 if(me.anonymous){
 el('pay').outerHTML=btn('Бүртгүүлээд төлөх →','account(1)','go')
 el('notice').textContent='Имэйл, нууц үгээр бүртгүүлнэ. Хичээлийн эрх, ахиц таны бүртгэлд хадгалагдана.'
 return
 }
 requestPayment('status')
}
const el=id=>document.getElementById(id)
let available=false,current=null,busy=false
function selectPack(i){
 if(busy)return
 selected=i
 document.querySelectorAll('.tier').forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===i));b.querySelector('em').textContent=k===i?'●':'○'})
 if(me.anonymous){sessionStorage.setItem('guestPack',String(i));return}
 el('pay').disabled=!available
 el('bill').hidden=current?.months!==[3,6,12][i]
 if(available)el('notice').textContent=''
}
function orderNow(){if(available&&!busy&&selected>=0)requestPayment('invoice',{months:[3,6,12][selected]})}
function bankTile(link){
 const a=document.createElement('a')
 a.href=link.link
 a.className='bank'
 const name=String(link.description||link.name||'Банк').trim()
 const icon=document.createElement('div')
 icon.className='bankIcon'
 icon.setAttribute('aria-hidden','true')
 icon.textContent=name.slice(0,2).toUpperCase()
 const src=String(link.logo||'').trim()
 if(/^https:\/\//i.test(src)||/^data:image\/(png|jpeg|webp);base64,/i.test(src)){
  const img=document.createElement('img')
  img.alt=''
  img.referrerPolicy='no-referrer'
  img.onload=()=>icon.replaceChildren(img)
  img.src=src
 }
 const caption=document.createElement('div')
 caption.textContent=name
 a.append(icon,caption)
 return a
}
function bill(o){
 current=o;selectPack([3,6,12].indexOf(o.months))
 const box=el('bill')
 box.innerHTML='<article><b>QPay · '+Number(o.amount).toLocaleString('en-US')+'₮</b><br><img alt="QPay QR" style="width:min(100%,240px)"><p>QR кодыг уншуулах эсвэл банкны апп сонгоно уу.</p><div class="banks"></div><button class="go" onclick="requestPayment(\'check\',{id:current.id})">Төлбөр шалгах</button><div role="status" id="feedback"></div></article>'
 box.querySelector('img').src='data:image/png;base64,'+o.qr
 for(const link of o.links){
 if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(link.link)||/^(javascript|data|vbscript|file|blob|intent|http):/i.test(link.link))continue
 box.querySelector('.banks').append(bankTile(link))

 }
 box.scrollIntoView({block:'center'})
}
async function requestPayment(action,body={}){
 if(busy)return
 const note=el('notice');busy=true;available=false;el('pay').disabled=true
 const info=action==='check'?el('feedback'):note
 info.textContent='Түр хүлээнэ үү…'
 try{
 const r=await call(action,body)
 const data=await r.json()
 if(note!==el('notice'))return
 if(data.lessons&&data.expiry>Date.now()){preview=!!data.preview;topics=data.lessons;expiry=data.expiry;unlocked=true;return plan()}
 available=data.ready!==false&&action!=='status'||data.ready===true
 if(data.error||!r.ok){info.textContent=data.error||'Дахин шалгана уу.';return}
 if(data.ready===false){note.textContent='QPay холболт хараахан идэвхжээгүй байна. Одоогоор төлбөр авахгүй.';return}
 info.textContent=''
 if(!data.order&&action==='status'&&sessionStorage.getItem('guestPack')!==null){
 const k=Number(sessionStorage.getItem('guestPack'));sessionStorage.removeItem('guestPack')
 if(packs[k]){busy=false;selectPack(k)}
 }
 if(data.order){busy=false;bill(data.order);if(action==='status')window.scrollTo(0,0)}
 }catch{info.textContent='Сүлжээгээ шалгаад дахин оролдоно уу.'}
 finally{busy=false;if(el('pay'))el('pay').disabled=!available||selected<0}
}
window.onhashchange=()=>{if(unlocked&&expiry>Date.now())plan()}


let mic=null,unit=0,line=0
function stopMic(){
 const old=mic;mic=null
 if(old){old.onend=old.onerror=old.onresult=null;try{old.abort()}catch{}}
 window.speechSynthesis?.cancel()
}
function words(s){
 return s.toLowerCase().replaceAll('’',"'").replace(/\b(i'm|it's|let's|i've|i'd|couldn't|i’ll|i'll|isn't|don't)\b/g,x=>({"i'm":"i am","it's":"it is","let's":"let us","i've":"i have","i'd":"i would","couldn't":"could not","i'll":"i will","isn't":"is not","don't":"do not"})[x]).replace(/\b[1-9]\b/g,n=>'zero one two three four five six seven eight nine'.split(' ')[+n]).match(/[a-z0-9']+/g)||[]
}
function compareLine(model,reply){
 const a=words(model),b=words(reply)
 let k=0
 while(k<a.length&&a[k]===b[k])k++
 if(k===a.length&&k===b.length)return ''
 if(!b.length)return 'Англиар хариулна уу.'
 let tip=''
 if(a[k]===b[k+1])tip='“'+b[k]+'” үгийг хасаад үзээрэй.'
 else if(a[k+1]===b[k]&&a[k])tip='“'+a[k]+'” үгийг оруулаарай.'
 else if(!a[k])tip='Жишээ энд дуусна. Сүүлийн үгсийг хасаарай.'
 else if(!b[k])tip='“'+a.slice(k).join(' ')+'” гэж үргэлжлүүлээрэй.'
 else tip='“'+b[k]+'” гэдгийг “'+a[k]+'” гэж солиод үзээрэй.'
 return (k+1)+' дэх үгнээс зөрлөө. '+tip
}
function target(){return topics[unit][line+1].split('|')[0]}
function practice(j=0,k=0){
 if(!unlocked||Date.now()>=expiry)return prices()
 unit=j;line=k
 const [en,mn]=topics[j][k+1].split('|')
 const hasMic=window.SpeechRecognition||window.webkitSpeechRecognition
 show(btn('← Миний төлөвлөгөө','plan()','back')+
 '<h1>Ярианы дасгал</h1><select aria-label="Сэдэв" onchange="practice(Number(this.value))">'+topics.map((t,i)=>'<option value="'+i+'" '+(i===j?'selected':'')+'>'+(i+1)+'. '+t[0]+'</option>').join('')+'</select>'+
 '<article class="speech"><label>Өгүүлбэр '+(k+1)+' / 3</label><h2>'+mn+'</h2><p>Англиар хэлээд жишээтэй тулгаарай.</p>'+
 btn('▷ Сонсох','speakLine(1)')+' '+btn('Удаан','speakLine(0.65)')+
 '<details><summary>Жишээ хариулт</summary><h3>'+en+'</h3></details>'+
 (hasMic?'<button id="mic" onclick="dictate()">Ярьж эхлэх</button><small>Хөтөч дууг таних үйлчилгээнд илгээж болзошгүй. Амархан Сур бичлэг хадгалахгүй.</small>':'<small>Энэ хөтөч яриа танихгүй тул хариултаа бичээрэй.</small>')+
 '<form onsubmit="event.preventDefault();checkLine()"><input aria-label="Англи хариулт" id="reply" placeholder="Англиар бичих…" lang="en" maxlength="250" autocomplete="off" required><button class="go">Шалгах</button></form><div id="result" role="status"></div><div id="next"></div></article>'+
 btn('Өмнөх','practice(unit,(line+2)%3)','back')+btn('Алгасах →','practice(unit,(line+1)%3)','back'))
 el('reply').oninput=()=>{el('result').textContent='';el('next').innerHTML=''}
}
function speakLine(rate){
 stopMic()
 if(el('mic'))el('mic').textContent='Ярьж эхлэх'
 const out=el('result')
 try{
 const u=new SpeechSynthesisUtterance(target());u.lang='en-US';u.rate=rate
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))out.textContent='Дуу тоглохгүй байна. Жишээ хариултыг нээнэ үү.'}
 speechSynthesis.speak(u)
 }catch{out.textContent='Дуу тоглуулах боломжгүй байна.'}
}
function dictate(){
 if(mic){mic.stop();return}
 stopMic()
 const out=el('result'),button=el('mic')
 try{
 const r=mic=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
 r.lang='en-US';r.continuous=false;r.interimResults=false
 button.textContent='Зогсоох';out.textContent='Сонсож байна…';el('next').innerHTML=''
 r.onerror=()=>out.textContent='Яриа танигдсангүй. Микрофоны зөвшөөрлөө шалгах эсвэл хариултаа бичнэ үү.'
 r.onend=()=>{if(mic===r){mic=null;button.textContent='Ярьж эхлэх';if(out.textContent==='Сонсож байна…')out.textContent='Дахин хэлж үзээрэй.'}}
 r.onresult=e=>{el('reply').value=e.results[0][0].transcript;if(el('say')){out.textContent="Текстээ шалгаад илгээнэ үү."}else checkLine()}
 r.start()
 }catch{stopMic();button.textContent='Ярьж эхлэх';out.textContent='Микрофон ажиллахгүй байна. Хариултаа бичээрэй.'}
}
function checkLine(){
 if(!unlocked||expiry<=Date.now())return prices()
 const error=compareLine(target(),el('reply').value)
 el('result').textContent=error||'Зөв! Таны хариулт жишээтэй таарлаа.'
 el('result').style.color=error?'#984417':'#137457'
 el('next').innerHTML=''
 if(error){document.querySelector('details').open=true;return}
 syncItem(unit+'-'+line);saved.practice??={};saved.practice[unit+'-'+line]=true
 localStorage.setItem('lingo1',JSON.stringify(saved))
 el('next').innerHTML=line<2?btn('Дараах өгүүлбэр →','practice(unit,line+1)','go'):btn('Дараах сэдэв →','practice((unit+1)%topics.length)','go')
}

let me={},preview=false,chat=[],subject=0
async function call(path,body={}){
 const token=await session()
 return fetch(CONFIG.url+'/functions/v1/api/'+path,{method:'POST',headers:{'content-type':'application/json',apikey:CONFIG.key,...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})
}
async function api(path,body={}){
 const r=await call(path,body)
 const v=await r.json()
 if(!r.ok)throw Object.assign(Error(v.error||'Дахин оролдоно уу.'),{status:r.status})
 return v
}
async function boot(){
 show('<p>Сургалтын мэдээлэл ачаалж байна…</p>')
 try{
 me=await session()?await api('profile').catch(e=>{if(e.status!==401)throw e;forget();return {anonymous:true}}):{anonymous:true}
 if(me.anonymous){
 saved=null
 const pending=sessionStorage.getItem('guestQuiz')
 if(pending)saved={a:JSON.parse(pending),done:{},practice:{}}
 nav(btn('Нэвтрэх','account(0)','nav'))
 return valid()?prices():quiz()
 }
 const pending=sessionStorage.getItem('guestQuiz')
 if(pending){
 saved={a:JSON.parse(pending),done:{},practice:{}}
 if(valid()){
 await api('quiz',{a:saved.a})
 me.answers=saved.a
 sessionStorage.removeItem('guestQuiz')
 }
 }
 nav((me.admin?btn('Удирдлага','adminPanel()','nav'):'')+btn('Гарах','logout()','nav'))
 if(me.answers){
 saved={a:me.answers,done:{},practice:{}}
 for(const key of me.items)saved[key.includes('-')?'practice':'done'][key]=true
 }else saved=null
 }catch{show('<p>Бүртгэлээ шалгаж чадсангүй.</p>'+btn('Дахин ачаалах','location.reload()'));return}
 if(me.admin&&location.hash==='#admin')return adminPanel()
 saved?prices():quiz()
}
function syncItem(item){
 api('finish',{item:String(item)}).catch(()=>{if(document.body)document.querySelector('header').title='Ахиц зөвхөн энэ төхөөрөмж дээр хадгалагдлаа.'})
}
function summary(order){
 const count=Object.keys(saved.done).length, next=order.find(j=>!saved.done[j])??order[0]
 return '<article class="overview"><small>'+ (preview?'Админы урьдчилсан үзлэг':'Хичээлийн ахиц')+'</small><h2>'+count+' / '+topics.length+' хичээл</h2><progress value="'+count+'" max="'+topics.length+'"></progress>'+stack(btn((count===topics.length?'Давтах · ':'Үргэлжлүүлэх · ')+topics[next][0],'start('+next+')','go')+btn('Номитой ярилцах','coach('+next+')'))+'</article>'
}
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const day=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Ulaanbaatar'})
async function loadUsers(){
 const box=el('users');box.textContent='Ачаалж байна…'
 try{
 const r=await fetch(CONFIG.url+'/rest/v1/rpc/admin_users',{method:'POST',headers:{'content-type':'application/json',apikey:CONFIG.key,authorization:'Bearer '+await session()},body:JSON.stringify({p_search:el('find').value})})
 if(!r.ok)throw Error()
 const {total,users}=await r.json()
 box.innerHTML='<p>Нийт '+total+' бүртгэл'+(users.length<total?' · '+users.length+' харуулж байна':'')+'</p>'+users.map(u=>{
 const active=u.expires&&Date.parse(u.expires)>Date.now()
 return '<div class="record"><strong>'+esc(u.email)+'</strong><small>Бүртгүүлсэн: '+day(u.registered)+'<br>Эрх: '+(u.expires?(active?'идэвхтэй, ':'дууссан, ')+day(u.expires)+(active?' хүртэл':''):'байхгүй')+'<br>Төлбөр: '+(u.paid?Number(u.paid).toLocaleString('en-US')+'₮ · сүүлд '+day(u.last_paid):'төлөөгүй')+(u.unpaid?' · төлөөгүй нэхэмжлэх '+u.unpaid:'')+'<br>Дууссан хичээл: '+u.lessons+'/32</small></div>'}).join('')
 }catch{box.textContent='Хэрэглэгчийн жагсаалт нээгдсэнгүй.'}
}
async function adminPanel(){
 show('<p>Тайлан ачаалж байна…</p>')
 const view=main.firstChild
 try{
 const {stats,orders,ready,ai}=await api('admin')
 if(main.firstChild!==view)return
 show(btn('← Буцах','location.reload()','back')+'<h1>Удирдлага</h1><p>QPay: '+(ready?'тохируулсан':'тохируулаагүй')+' · Номи AI: '+(ai?'тохируулсан':'тохируулаагүй')+'</p>'+'<section>'+[['Баталгаажсан орлого',Number(stats.total).toLocaleString('en-US')+'₮'],['Төлсөн захиалга',stats.sales],['Идэвхтэй суралцагч',stats.members]].map(([label,value])=>'<div class="unit"><small>'+label+'</small><h2>'+value+'</h2></div>').join('')+'</section>'+
 stack(btn(valid()?'Багц ба хичээл үзэх':'Сорил өгөх',valid()?'prices()':'quiz()','go'))+
 '<h2>Сүүлийн нэхэмжлэхүүд</h2>'+(orders.length?orders.map(o=>'<div class="record"><strong>'+o.months+' сар · '+o.amount.toLocaleString('en-US')+'₮</strong><small>'+new Date(o.created).toLocaleString('mn-MN',{timeZone:'Asia/Ulaanbaatar'})+' · '+(o.expiry?(o.expiry>Date.now()?'Идэвхтэй':'Дууссан'):'Төлбөр баталгаажаагүй')+' · '+o.id.slice(-8)+'</small></div>').join(''):'<p>Нэхэмжлэх үүсээгүй байна.</p>')+'<h2>Хэрэглэгчид</h2><form class="speech" onsubmit="event.preventDefault();loadUsers()"><input id="find" type="search" aria-label="Имэйлээр хайх" placeholder="Имэйлээр хайх…"></form><div id="users" role="status"></div>')
 loadUsers()
 }catch{show('<p>Тайлан нээгдсэнгүй.</p>'+btn('Буцах','location.reload()'))}
}
function coach(j){
 if(!unlocked||expiry<=Date.now())return prices()
 subject=j;chat=[]
 show(btn('← Төлөвлөгөө','plan()','back')+'<h1>Номитой ярилцах</h1><select aria-label="Ярианы сэдэв" onchange="coach(+this.value)">'+topics.map(([name],i)=>'<option value="'+i+'" '+(i===j?'selected':'')+'>'+name+'</option>').join('')+'</select>'+
 '<article class="speech"><div class="nomi"></div><b>Номи · '+(me.ai?'AI багш':'Жишээ яриа')+'</b><div id="thread" aria-live="polite"></div>'+
 '<small>'+(me.ai?'Илгээсэн текстийг AI үйлчилгээ (OpenAI) боловсруулна. Хувийн мэдээлэл бүү оруулаарай. Өдөрт 30 хүртэл хариулт авна.':'AI холбогдоогүй. Монгол өгүүлбэрийг англиар хэлэх эсвэл бичих дасгал хийе.')+'</small>'+
 '<form id="say" onsubmit="event.preventDefault();talk()"><input id="reply" aria-label="Хариулт" maxlength="450" placeholder="Англиар хариулаарай…" required><div class="actions">'+((window.SpeechRecognition||window.webkitSpeechRecognition)?'<button type="button" id="mic" onclick="dictate()">Ярих</button>':'')+'<button class="go">Илгээх</button></div></form><div id="result" role="status"></div><div id="next"></div></article>')
 bubble(me.ai?'Hi! I’m Nomi. Энэ сэдвээр англиар нэг өгүүлбэр бичээрэй. Алдвал монголоор тайлбарлаж өгнө.':topics[j][1].split('|')[1],false,me.ai)
}
function bubble(text,self=false,audio=true){
 const node=document.createElement('div');node.className=self?'message self':'message';node.textContent=text
 if(!self&&audio&&window.speechSynthesis){
 const b=document.createElement('button');b.textContent='▷ Сонсох';b.onclick=()=>{stopMic();const u=new SpeechSynthesisUtterance(text.replace(/[А-Яа-яЁёҮүӨө]/g,''));u.lang='en-US';speechSynthesis.speak(u)};node.append(b)
 }
 el('thread').append(node);node.scrollIntoView({block:'nearest'})
}
async function talk(){
 if(!unlocked||expiry<=Date.now())return prices()
 const form=el('say'),input=el('reply'),line=input.value.trim()
 if(!line||form.inert)return
 stopMic();if(el('mic'))el('mic').textContent='Ярих'
 input.value='';bubble(line,true);el('result').textContent=''
 if(!me.ai){
 const k=chat.length+1,[en,mn]=topics[subject][k].split('|'),err=compareLine(en,line)
 if(err){bubble(err+' Жишээ — '+en,false,false);return}
 chat.push(line);bubble(en)
 if(k<3)bubble('Зөв! Дараагийн өгүүлбэр — '+topics[subject][k+1].split('|')[1],false,false)
 else{form.hidden=true;el('next').innerHTML=btn('Дараагийн сэдэв','coach((subject+1)%topics.length)','go')}
 return
 }
 form.inert=true;el('result').textContent='Номи хариулж байна…'
 try{
 const {reply}=await api('coach',{topic:subject,level,messages:[...chat.slice(-8),line]})
 if(form!==el('say'))return
 chat.push(line,reply);bubble(reply);el('result').textContent=''
 }catch(e){if(form===el('say')){input.value=line;el('result').textContent=e.message}}
 finally{form.inert=false}
}

const KEY='amarhansur-session'
let refreshing=null
const nav=html=>{document.querySelector('#nav').innerHTML=html}
const forget=()=>localStorage.removeItem(KEY)
async function auth(grant,body){
 const r=await fetch(CONFIG.url+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{'content-type':'application/json',apikey:CONFIG.key},body:JSON.stringify(body)})
 const v=await r.json().catch(()=>({}))
 if(!r.ok)throw Object.assign(Error(r.status===429?'Олон удаа оролдлоо. Түр хүлээнэ үү.':'Имэйл эсвэл нууц үг буруу байна.'),{status:r.status})
 localStorage.setItem(KEY,JSON.stringify({access:v.access_token,refresh:v.refresh_token,until:Date.now()+v.expires_in*1000}))
 return v.access_token
}
async function session(){
 const s=JSON.parse(localStorage.getItem(KEY)||'null')
 if(!s)return ''
 if(s.until-Date.now()>60000)return s.access
 refreshing??=auth('refresh_token',{refresh_token:s.refresh}).catch(e=>{if(e.status>=400&&e.status<500&&e.status!==429){forget();return ''}throw e}).finally(()=>{refreshing=null})
 return refreshing
}
function account(create){
 show(btn('← Буцах',valid()?'prices()':'quiz()','back')+'<h1>'+(create?'Бүртгүүлэх':'Нэвтрэх')+'</h1><article class="settings"><form onsubmit="event.preventDefault();enter('+create+')">'+
 '<label for="email">Имэйл</label><input id="email" type="email" autocomplete="email" maxlength="200" required>'+
 '<label for="password">Нууц үг</label><input id="password" type="password" autocomplete="'+(create?'new':'current')+'-password" minlength="8" maxlength="72" required>'+
 (create?'<small>8-аас доошгүй тэмдэгт. Имэйлээ зөв бичсэн эсэхээ шалгаарай, дараа нь энэ хаягаар нэвтэрнэ.</small>':'<small>Нууц үгээ мартсан бол <a href="contact.html">бидэнтэй холбогдоорой</a>.</small>')+
 '<div class="stack"><button class="go">'+(create?'Бүртгүүлээд үргэлжлүүлэх':'Нэвтрэх')+'</button></div><div id="keyStatus" role="alert"></div></form>'+
 '<div class="stack">'+btn(create?'Бүртгэлтэй юу? Нэвтрэх':'Шинээр бүртгүүлэх','account('+(create?0:1)+')','back')+'</div></article>')
}
async function enter(create){
 const status=el('keyStatus'),form=el('email').form,email=el('email').value.trim().toLowerCase(),password=el('password').value
 if(form.inert)return
 form.inert=true;status.textContent='Түр хүлээнэ үү…'
 try{
 if(create)await api('register',{email,password})
 await auth('password',{email,password})
 await boot()
 }catch(e){status.textContent=e instanceof TypeError?'Сүлжээгээ шалгаад дахин оролдоно уу.':e.message}
 finally{form.inert=false}
}
async function logout(){
 const token=await session().catch(()=>'')
 if(token)await fetch(CONFIG.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:CONFIG.key,authorization:'Bearer '+token}}).catch(()=>{})
 for(const k of [KEY,'lingo1','guestDone'])localStorage.removeItem(k)
 sessionStorage.clear();location.replace('./')
}

boot()