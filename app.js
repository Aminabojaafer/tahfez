(function(){
'use strict';
var CACHE_TTL=30000;
function cacheKey(payload){
  var action=String(payload.action||'');
  var clean={}; Object.keys(payload).sort().forEach(function(k){if(k!=='bypassCache'&&k!=='token')clean[k]=payload[k]});
  return 'quran_v11_'+action+'_'+JSON.stringify(clean);
}
window.QuranApp={
 get token(){return sessionStorage.getItem(APP_CONFIG.SESSION_KEY)||''},
 get user(){try{return JSON.parse(sessionStorage.getItem(APP_CONFIG.USER_KEY)||'{}')}catch(e){return {}}},
 esc:function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})},
 today:function(){return new Date().toISOString().slice(0,10)},
 api:function(data){
   var self=this,payload=Object.assign({},data||{}),action=String(payload.action||'');
   var cacheable=['getDashboard','getDashboardRecords','getSessionRoster','getTeachers','getCircles','getStudents','getStudent','getStudentPlan','getPlanPages','getPlanProgress','getStudentProfile','getAttendance','getMemorization','getBehavior','getNotes','getCenterAnalytics','getStudentReport','getCenterSettings','getQuran','getUsers','getAuditLog','getSmartAlerts','getStudentGoals','getParentDashboard','getParentAccounts'];
   var canCache=cacheable.indexOf(action)>=0&&!payload.bypassCache;
   var key=cacheKey(payload);
   if(canCache){try{var raw=sessionStorage.getItem(key);if(raw){var hit=JSON.parse(raw);if(hit.expires>Date.now())return Promise.resolve(hit.value);sessionStorage.removeItem(key)}}catch(e){}}
   return new Promise(function(resolve,reject){
     if(!APP_CONFIG.GOOGLE_SCRIPT_URL){reject(new Error('رابط Google Apps Script غير مضبوط.'));return}
     var cb='quran_v11_cb_'+Date.now()+'_'+Math.random().toString(36).slice(2),s=document.createElement('script'),done=false;
     var timer=setTimeout(function(){finish();reject(new Error('انتهت مهلة الاتصال بالخادم.'))},20000);
     function finish(){if(done)return;done=true;clearTimeout(timer);s.remove();try{delete window[cb]}catch(e){}}
     window[cb]=function(r){finish();if(!canCache&&r&&r.success)self.clearCache();if(canCache&&r&&r.success){try{sessionStorage.setItem(key,JSON.stringify({expires:Date.now()+CACHE_TTL,value:r}))}catch(e){}}resolve(r)};
     var params=Object.assign({},payload);if(self.token)params.token=self.token;
     var url=APP_CONFIG.GOOGLE_SCRIPT_URL+(APP_CONFIG.GOOGLE_SCRIPT_URL.indexOf('?')>=0?'&':'?')+'callback='+encodeURIComponent(cb);
     Object.keys(params).forEach(function(k){url+='&'+encodeURIComponent(k)+'='+encodeURIComponent(params[k]==null?'':params[k])});
     s.onerror=function(){finish();reject(new Error('تعذر الاتصال بخدمة Google Apps Script.'))};s.src=url;document.head.appendChild(s);
   });
 },
 requireAuth:function(role){if(!this.token){location.href='login.html';return false}if(role&&this.user.role!==role){location.href='dashboard.html';return false}var page=(location.pathname.split('/').pop()||'').toLowerCase();if(this.user.mustChangePassword&&page!=='settings.html'&&page!=='login.html'){location.href='settings.html?force=1';return false}return true},
 logout:function(){var self=this;return self.api({action:'logout'}).catch(function(){}).finally(function(){sessionStorage.clear();location.href='login.html'})},
 clearCache:function(){try{Object.keys(sessionStorage).filter(function(k){return k.indexOf('quran_v11_')===0||k.indexOf('quran_api_')===0}).forEach(function(k){sessionStorage.removeItem(k)})}catch(e){}},
 toast:function(text,type){var el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';document.body.appendChild(el)}el.className='toast '+(type||'');el.textContent=text;clearTimeout(el._timer);el._timer=setTimeout(function(){el.className='toast'},3500)},
 nav:function(active){
   var u=this.user,nav=document.querySelector('.nav');
   if(nav){
     var groups=[];
     if(u.role==='parent'){
       groups=[{title:'بوابة ولي الأمر',items:[['parent','الرئيسية','parent_portal.html']]},{title:'الحساب',items:[['settings','الإعدادات','settings.html']]}];
     }else{
       groups=[{title:'الرئيسية',items:[['dashboard','الرئيسية','dashboard.html']]},{title:'الطلاب والمتابعة',items:[['students','الطلاب','students.html'],['reports','التقارير','reports.html'],['alerts','يحتاج متابعة','alerts.html']]}];
       if(u.role==='admin'){groups.push({title:'إدارة المركز',items:[['circles','الحلقات','circles.html'],['teachers','المعلمون','teachers.html'],['users','المستخدمون','users.html'],['parents','أولياء الأمور','parent_accounts.html']]});groups.push({title:'النظام',items:[['settings','الإعدادات','settings.html'],['quran','مرجع القرآن','quran.html'],['audit','سجل العمليات','audit.html']]});}else{groups.push({title:'الحساب',items:[['settings','الإعدادات','settings.html']]});}
     }
     nav.innerHTML='';groups.forEach(function(g){var h=document.createElement('div');h.className='nav-group-title';h.textContent=g.title;nav.appendChild(h);g.items.forEach(function(item){var a=document.createElement('a');a.href=item[2];a.dataset.nav=item[0];a.textContent=item[1];if(item[0]===active)a.classList.add('active');nav.appendChild(a)})});
   }
   var name=document.getElementById('currentUser');if(name)name.textContent=(u.role==='admin'?'الإدارة: ':u.role==='parent'?'ولي الأمر: ':'المعلم: ')+(u.name||u.username||'');
   var out=document.getElementById('logout');if(out)out.onclick=function(){QuranApp.logout()};
   this.mountMobileMenu();
   applyCenterBrand();
 },
 mountMobileMenu:function(){
   if(document.querySelector('.mobile-menu'))return;
   var btn=document.createElement('button');btn.className='mobile-menu';btn.type='button';btn.setAttribute('aria-label','فتح القائمة');btn.textContent='☰';
   var overlay=document.createElement('div');overlay.className='mobile-overlay';document.body.appendChild(btn);document.body.appendChild(overlay);
   function close(){document.body.classList.remove('menu-open');overlay.classList.remove('show')}
   btn.onclick=function(){document.body.classList.toggle('menu-open');overlay.classList.toggle('show')};overlay.onclick=close;
 },
 table:function(headers,rows,keys){if(!rows||!rows.length)return '<div class="empty">لا توجد بيانات حالياً.</div>';return '<div class="table-scroll"><table><thead><tr>'+headers.map(function(h){return '<th>'+QuranApp.esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+keys.map(function(k){return '<td>'+QuranApp.esc(r[k])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'},
 fillSelect:function(sel,items,valueKey,textKey,placeholder){sel.innerHTML='<option value="">'+(placeholder||'اختر')+'</option>'+(items||[]).map(function(x){return '<option value="'+QuranApp.esc(x[valueKey])+'">'+QuranApp.esc(x[textKey])+'</option>'}).join('')}
};
})();

function applyCenterBrand(){
  var nodes=document.querySelectorAll('.brand');
  if(!nodes.length)return;
  var fallback='🕌';
  var cached=null;
  try{cached=JSON.parse(sessionStorage.getItem('quran_center_brand')||'null')}catch(e){}
  function render(st){
    st=st||{}; var name=st.centerName||'مركز تحفيظ القرآن',logo=st.logoUrl||'';
    nodes.forEach(function(n){
      n.innerHTML='';
      if(logo){var img=document.createElement('img');img.className='brand-logo';img.alt='شعار المركز';img.src=logo;img.onerror=function(){this.replaceWith(makeFallback())};n.appendChild(img)}else n.appendChild(makeFallback());
      var wrap=document.createElement('span');wrap.className='brand-copy';wrap.innerHTML='<span class="brand-name">'+QuranApp.esc(name)+'</span><small>نظام إدارة المركز</small>';n.appendChild(wrap);
    });
  }
  function makeFallback(){var s=document.createElement('span');s.className='brand-logo fallback';s.textContent=fallback;return s}
  if(cached){render(cached);return}
  QuranApp.api({action:'getPublicCenterSettings'}).then(function(r){if(r&&r.success){try{sessionStorage.setItem('quran_center_brand',JSON.stringify(r.settings))}catch(e){}render(r.settings)}}).catch(function(){render({})});
}
