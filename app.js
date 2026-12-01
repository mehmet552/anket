(() => {
  const criteria = ['Teslimat Hızı','Uygulama Kullanım Kolaylığı','Fiyat ve Kampanyalar','Restoran Çeşitliliği','Müşteri Desteği'];
  const definitions = [
    'Siparişin tahmini ve gerçek teslimat süresinin kısalığı.',
    'Arayüzün anlaşılırlığı, sipariş akışının rahatlığı ve gezinme kolaylığı.',
    'Yemek fiyatlarının rekabetçiliği, indirim ve kampanya sıklığı, teslimat ücretlerinin uygunluğu.',
    'Farklı mutfak türleri ve restoran seçeneklerinin zenginliği.',
    'Sorun çözme hızı ve iletişim kanallarının yeterliliği.'
  ];
  const apps = ['Yemeksepeti','Getir','Trendyol Go (Uber Eats)','Migros Yemek','Fuudy'];
  const pairs = [];
  for(let i=0;i<criteria.length;i++) for(let j=i+1;j<criteria.length;j++) pairs.push({id:`p${i+1}_${j+1}`,left:criteria[i],right:criteria[j]});
  const definitionMarkup=criteria.map((criterion,i)=>`<p><strong>K${i+1} — ${escapeHtml(criterion)}:</strong> ${escapeHtml(definitions[i])}</p>`).join('');
  document.querySelector('#criterion-definitions').innerHTML=definitionMarkup;
  document.querySelector('#rating-definitions').innerHTML=definitionMarkup;
  const choices=document.querySelector('#app-choices');
  apps.concat(['Diğer']).forEach((name,i)=>{const value=name==='Diğer'?'Diğer':name;const id=`app-${i}`;choices.insertAdjacentHTML('beforeend',`<div class="choice-card"><input type="radio" name="favorite_app" id="${id}" value="${escapeHtml(value)}" required><label for="${id}">${escapeHtml(name)}</label></div>`)});
  document.querySelectorAll('input[name="favorite_app"]').forEach(el=>el.addEventListener('change',()=>{const other=el.value==='Diğer'&&el.checked;document.querySelector('#other-wrap').hidden=!other;document.querySelector('#app-other').required=other}));
  const pairList=document.querySelector('#pairwise-list');
  pairList.insertAdjacentHTML('beforebegin','<div class="scale-key"><span>← Soldaki kriter daha önemli</span><span>Eşit</span><span>Sağdaki kriter daha önemli →</span></div>');
  const scale=[9,7,5,3,0,-3,-5,-7,-9];
  pairs.forEach(pair=>{const choices=scale.map(value=>{const label=value===0?'1':Math.abs(value);const extra=value===0?' class="equal"':'';return `<label${extra}><input type="radio" name="${pair.id}" value="${value}" required aria-label="${value===0?'Eşit önem (1)':value>0?`${pair.left}, ${value} düzeyinde daha önemli`:`${pair.right}, ${Math.abs(value)} düzeyinde daha önemli`}"><span>${label}</span></label>`}).join('');pairList.insertAdjacentHTML('beforeend',`<div class="pair-row"><span class="criterion">${escapeHtml(pair.left)}</span><div class="scale">${choices}</div><span class="criterion">${escapeHtml(pair.right)}</span></div>`)});
  const ratingList=document.querySelector('#ratings-list');
  apps.forEach((app,ai)=>{const fields=criteria.map((criterion,ci)=>`<div class="rating-item"><label for="r${ai}_${ci}">${escapeHtml(criterion)}</label><select id="r${ai}_${ci}" name="rating_${ai}_${ci}" required aria-label="${escapeHtml(app)}, ${escapeHtml(criterion)}"><option value="">–</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></div>`).join('');ratingList.insertAdjacentHTML('beforeend',`<div class="rating-card"><p class="rating-title">${escapeHtml(app)}</p><div class="rating-grid">${fields}</div></div>`)});
  const client=makeClient();
  document.querySelector('#survey-form').addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;const message=document.querySelector('#form-message');const button=document.querySelector('#submit-button');message.textContent='';message.className='';if(!client){message.textContent='Anket sistemi henüz yapılandırılmamış. Lütfen daha sonra tekrar deneyin.';message.className='error';return}const data=new FormData(form);const favorite=data.get('favorite_app');if(favorite==='Diğer'&&!String(data.get('app_other')||'').trim()){document.querySelector('#app-other').focus();message.textContent='Lütfen kullandığınız uygulamanın adını yazın.';message.className='error';return}const response={frequency:data.get('frequency'),favorite_app:favorite==='Diğer'?String(data.get('app_other')).trim():favorite,age:Number(data.get('age')),gender:data.get('gender'),pairwise:{},ratings:{}};pairs.forEach(pair=>response.pairwise[pair.id]=Number(data.get(pair.id)));apps.forEach((app,ai)=>{response.ratings[app]={};criteria.forEach((criterion,ci)=>response.ratings[app][criterion]=Number(data.get(`rating_${ai}_${ci}`)))});button.disabled=true;button.innerHTML='Gönderiliyor…';try{const {error}=await client.from('survey_responses').insert({response});if(error)throw error;form.reset();document.querySelector('#other-wrap').hidden=true;message.textContent='Teşekkürler! Yanıtınız güvenle kaydedildi.';message.className='success';window.scrollTo({top:document.querySelector('.submit-area').offsetTop,behavior:'smooth'})}catch(error){console.error(error);message.textContent='Yanıtınız kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyin.';message.className='error'}finally{button.disabled=false;button.innerHTML='Yanıtlarımı gönder <span aria-hidden="true">→</span>'}});
  function makeClient(){const c=window.SURVEY_CONFIG||{};if(!c.supabaseUrl||!c.supabaseAnonKey||!window.supabase)return null;return window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey)}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
})();
