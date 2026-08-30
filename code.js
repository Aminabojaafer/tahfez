/* =========================================================
   نظام إدارة مركز تحفيظ القرآن - Google Apps Script
   مرتبط بملف Google Sheets الذي يحتوي على أوراق:
   المعلمين، الحضور، الحفظ، السلوك، الملاحظات، الطلاب، الحلقات، القرآن
   ========================================================= */

const SHEET_TEACHERS='المعلمين';
const SHEET_CIRCLES='الحلقات';
const SHEET_STUDENTS='الطلاب';
const SHEET_ATTENDANCE='الحضور';
const SHEET_MEMORIZATION='الحفظ';
const SHEET_BEHAVIOR='السلوك';
const SHEET_NOTES='الملاحظات';
const SHEET_QURAN='القرآن';
const SHEET_USERS='المستخدمون';
const SHEET_PLANS='خطط الطلاب';
const SHEET_AUDIT='سجل العمليات';
const SHEET_PARENT_ACCOUNTS='حسابات أولياء الأمور';
const SHEET_GOALS='أهداف الطلاب';
const SESSION_PREFIX='QURAN_SESSION_';
const SESSION_TTL=21600;

function doGet(e){
  try{
    const p=(e&&e.parameter)||{};
    const action=String(p.action||'').trim();
    let result;
    switch(action){
      case 'login': result=login(p); break;
      case 'logout': result=logout(p); break;
      case 'test': result={success:true,message:'الاتصال مع النظام يعمل بنجاح.'}; break;
      case 'getPublicCenterSettings': result=getPublicCenterSettings(); break;
      case 'uploadCenterLogo': result=withAuth(p,function(ctx){return requireAdmin(ctx),uploadCenterLogo(p);}); break;
      case 'repairInitialAccounts': result=repairInitialAccounts(); break;
      case 'createTeacherAccountAmin': result=createTeacherAccountAmin(); break;
      case 'getDashboard': result=withAuth(p,function(ctx){return getDashboard(ctx);}); break;
      case 'getDashboardRecords': result=withAuth(p,function(ctx){return getDashboardRecords(ctx);}); break;
      case 'getSessionRoster': result=withAuth(p,function(ctx){return getSessionRoster(ctx,p.date);}); break;
      case 'getTeachers': result=withAuth(p,function(ctx){return getTeachers(ctx);}); break;
      case 'getTeacher': result=withAuth(p,function(ctx){return getTeacher(ctx,p.teacherId);}); break;
      case 'saveTeacher': result=withAuth(p,function(ctx){return requireAdmin(ctx),saveTeacher(p);}); break;
      case 'getCircles': result=withAuth(p,function(ctx){return getCircles(ctx);}); break;
      case 'saveCircle': result=withAuth(p,function(ctx){return requireAdmin(ctx),saveCircle(p);}); break;
      case 'getStudents': result=withAuth(p,function(ctx){return getStudents(ctx);}); break;
      case 'getStudent': result=withAuth(p,function(ctx){return getStudentForContext(ctx,p.studentId);}); break;
      case 'getStudentTracking': result=withAuth(p,function(ctx){return getStudentTrackingForContext(ctx,p.studentId);}); break;
      case 'getAttendance': result=withAuth(p,function(ctx){return getAttendanceForContext(ctx,p.studentId);}); break;
      case 'getMemorization': result=withAuth(p,function(ctx){return getMemorizationForContext(ctx,p.studentId);}); break;
      case 'getStudentPlan': result=withAuth(p,function(ctx){return getStudentPlanForContext(ctx,p.studentId);}); break;
      case 'getPlanPages': result=withAuth(p,function(ctx){return getPlanPagesForContext(ctx,p.studentId);}); break;
      case 'getPlanProgress': result=withAuth(p,function(ctx){return getPlanProgressForContext(ctx,p.studentId);}); break;
      case 'getStudentProfile': result=withAuth(p,function(ctx){return getStudentProfileForContext(ctx,p.studentId,p.fromDate,p.toDate);}); break;
      case 'getCenterAnalytics': result=withAuth(p,function(ctx){return getCenterAnalytics(ctx,p.fromDate,p.toDate,p.circleId,p.teacherId);}); break;
      case 'getStudentReport': result=withAuth(p,function(ctx){return getStudentReportForContext(ctx,p.studentId,p.fromDate,p.toDate);}); break;
      case 'saveStudentPlan': result=withAuth(p,function(ctx){return saveStudentPlanForContext(ctx,p);}); break;
      case 'getBehavior': result=withAuth(p,function(ctx){return getBehaviorForContext(ctx,p.studentId);}); break;
      case 'getNotes': result=withAuth(p,function(ctx){return getNotesForContext(ctx,p.studentId);}); break;
      case 'getQuran': result=withAuth(p,function(ctx){return getQuran();}); break;
      case 'diagnoseQuran': result=withAuth(p,function(ctx){return getQuran();}); break;
      case 'getUsers': result=withAuth(p,function(ctx){return requireAdmin(ctx),getUsers();}); break;
      case 'saveUser': result=withAuth(p,function(ctx){return requireAdmin(ctx),saveUser(p);}); break;
      case 'saveStudent': result=withAuth(p,function(ctx){return saveStudentForContext(ctx,p);}); break;
      case 'updateStudent': result=withAuth(p,function(ctx){return updateStudentForContext(ctx,p);}); break;
      case 'updateTeacher': result=withAuth(p,function(ctx){return requireAdmin(ctx),updateTeacher(p);}); break;
      case 'updateCircle': result=withAuth(p,function(ctx){return requireAdmin(ctx),updateCircle(p);}); break;
      case 'changePassword': result=withAuth(p,function(ctx){return changeOwnPassword(ctx,p);}); break;
      case 'setUserStatus': result=withAuth(p,function(ctx){return requireAdmin(ctx),setUserStatus(p);}); break;
      case 'getAuditLog': result=withAuth(p,function(ctx){return requireAdmin(ctx),getAuditLog(p);}); break;
      case 'createBackup': result=withAuth(p,function(ctx){return requireAdmin(ctx),createBackup();}); break;
      case 'getCenterSettings': result=withAuth(p,function(ctx){return getCenterSettings(ctx);}); break;
      case 'getSmartAlerts': result=withAuth(p,function(ctx){return getSmartAlerts(ctx,p.fromDate,p.toDate);}); break;
      case 'getStudentGoals': result=withAuth(p,function(ctx){return getStudentGoalsForContext(ctx,p.studentId);}); break;
      case 'saveStudentGoal': result=withAuth(p,function(ctx){return saveStudentGoalForContext(ctx,p);}); break;
      case 'getParentDashboard': result=withAuth(p,function(ctx){return getParentDashboard(ctx,p.studentId,p.fromDate,p.toDate);}); break;
      case 'getParentAccounts': result=withAuth(p,function(ctx){return requireAdmin(ctx),getParentAccounts();}); break;
      case 'saveParentAccount': result=withAuth(p,function(ctx){return requireAdmin(ctx),saveParentAccount(p);}); break;
      case 'setParentStatus': result=withAuth(p,function(ctx){return requireAdmin(ctx),setParentStatus(p);}); break;
      case 'saveCenterSettings': result=withAuth(p,function(ctx){return requireAdmin(ctx),saveCenterSettings(p);}); break;
      case 'saveAttendance': result=withAuth(p,function(ctx){return saveAttendanceForContext(ctx,p);}); break;
      case 'saveMemorization': result=withAuth(p,function(ctx){return saveMemorizationForContext(ctx,p);}); break;
      case 'saveBehavior': result=withAuth(p,function(ctx){return saveBehaviorForContext(ctx,p);}); break;
      case 'saveNote': result=withAuth(p,function(ctx){return saveNoteForContext(ctx,p);}); break;
      default: result={success:true,message:'نظام إدارة مركز تحفيظ القرآن يعمل بنجاح.'};
    }
    return createResponse(result,p.callback);
  }catch(err){return createResponse({success:false,message:err.message||'حدث خطأ غير معروف.'},e&&e.parameter&&e.parameter.callback);}
}

function doPost(e){return doGet(e);}

function createResponse(result,callback){
  const json=JSON.stringify(result);
  if(callback)return ContentService.createTextOutput(callback+'('+json+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function getSpreadsheet(){return SpreadsheetApp.getActiveSpreadsheet();}

function setupSheets(){
  const ss=getSpreadsheet();
  createSheetWithHeaders(ss,SHEET_TEACHERS,['الاسم','المواليد','رقم الهاتف','التحصيل العلمي','ملاحظات']);
  createSheetWithHeaders(ss,SHEET_CIRCLES,['معرف الحلقة','اسم الحلقة','معرف المعلم','اسم المعلم','تاريخ الإنشاء','الحالة']);
  createSheetWithHeaders(ss,SHEET_STUDENTS,['معرف الطالب','الاسم','اسم الأب','المواليد','العنوان','الولي','صلة الولي','رقم هاتف الولي','معرف الحلقة','اسم الحلقة','معرف المعلم','اسم المعلم','الخطة/رقم الجزء','تاريخ التسجيل','الحالة']);
  createSheetWithHeaders(ss,SHEET_ATTENDANCE,['معرف السجل','معرف الطالب','اسم الطالب','معرف الحلقة','التاريخ','الحالة','ملاحظات','تاريخ التسجيل']);
  createSheetWithHeaders(ss,SHEET_MEMORIZATION,['معرف السجل','معرف الطالب','اسم الطالب','الجزء','الصفحة','التقييم','ملاحظات','التاريخ','تاريخ التسجيل','نوع التسميع']);
  createSheetWithHeaders(ss,SHEET_BEHAVIOR,['معرف السجل','معرف الطالب','اسم الطالب','التاريخ','الانضباط','احترام المعلم','احترام الزملاء','المحافظة على الصلاة','النظافة','الالتزام بالواجب','ملاحظات','تاريخ التسجيل']);
  createSheetWithHeaders(ss,SHEET_NOTES,['معرف السجل','معرف الطالب','اسم الطالب','التاريخ','ملاحظات المعلم','تاريخ التسجيل']);
  createSheetWithHeaders(ss,SHEET_USERS,['معرف المستخدم','اسم المستخدم','كلمة المرور','الصلاحية','معرف المعلم','اسم المعلم','الحالة','تاريخ الإنشاء']);
  createSheetWithHeaders(ss,SHEET_PLANS,['معرف الخطة','معرف الطالب','اسم الطالب','الجزء','تاريخ البداية','التاريخ المستهدف','الحفظ اليومي','المراجعة اليومية','أيام الدراسة','الحالة','تاريخ الإنشاء']);
  createSheetWithHeaders(ss,SHEET_AUDIT,['معرف العملية','اسم المستخدم','الصلاحية','العملية','التفاصيل','التاريخ']);
  createSheetWithHeaders(ss,SHEET_PARENT_ACCOUNTS,['معرف حساب الولي','اسم المستخدم','كلمة المرور','اسم الولي','رقم الهاتف','معرفات الطلاب','الحالة','يجب تغيير كلمة المرور','تاريخ الإنشاء']);
  createSheetWithHeaders(ss,SHEET_GOALS,['معرف الهدف','معرف الطالب','اسم الطالب','نوع الهدف','الوصف','القيمة المستهدفة','القيمة الحالية','الوحدة','تاريخ البداية','التاريخ المستهدف','الحالة','تاريخ الإنشاء']);
  setupQuranSheet();
}

function createSheetWithHeaders(ss,name,headers){
  let sh=ss.getSheetByName(name); if(!sh)sh=ss.insertSheet(name);
  if(sh.getLastRow()===0){sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold');sh.setFrozenRows(1);return;}
  const existing=sh.getLastColumn()?sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(normalizeText):[];
  const missing=headers.filter(function(h){return existing.indexOf(normalizeText(h))<0;});
  if(missing.length){sh.getRange(1,sh.getLastColumn()+1,1,missing.length).setValues([missing]).setFontWeight('bold');}
  if(sh.getFrozenRows()<1)sh.setFrozenRows(1);
}

function setupQuranSheet(){
  const ss=getSpreadsheet(); let sh=ss.getSheetByName(SHEET_QURAN); if(!sh)sh=ss.insertSheet(SHEET_QURAN);
  if(sh.getLastRow()===0){sh.getRange(1,1,1,2).setValues([['الصفحة','الجزء']]).setFontWeight('bold');sh.setFrozenRows(1);}
  return sh;
}

function normalizeText(v){return String(v==null?'':v).trim().replace(/\s+/g,' ');}
function normalizeNumberText(v){
  return normalizeText(v).replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));}).replace(/[۰-۹]/g,function(c){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));}).replace(/[,،]/g,'').replace(/\.0+$/,'');
}
function sameNumber(a,b){return normalizeNumberText(a)===normalizeNumberText(b);}
function normalizeKey(v){return normalizeText(v).toLowerCase();}
function generateId(prefix){return prefix+'-'+Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyyMMddHHmmss')+'-'+Math.floor(Math.random()*100000);}
function getToday(){return Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');}
function formatDateValue(v){if(!v)return '';if(Object.prototype.toString.call(v)==='[object Date]')return Utilities.formatDate(v,Session.getScriptTimeZone(),'yyyy-MM-dd');return String(v).trim();}
function getHeaderMap(sh){const n=sh.getLastColumn();const a=n?sh.getRange(1,1,1,n).getValues()[0]:[];const m={};a.forEach(function(x,i){const k=normalizeText(x);if(k)m[k]=i;});return m;}
function col(row,map,name){return map[normalizeText(name)]===undefined?'':row[map[normalizeText(name)]];}
function boolStatus(v,def){const x=normalizeText(v);return x||def;}

/* ========================= المصادقة ========================= */
function hashPassword(password){const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(password),Utilities.Charset.UTF_8);return bytes.map(function(b){return (b<0?b+256:b).toString(16).padStart(2,'0');}).join('');}
function sessionKey(token){return SESSION_PREFIX+token;}
function createSession(user){const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');CacheService.getScriptCache().put(sessionKey(token),JSON.stringify(user),SESSION_TTL);return token;}
function getSession(token){if(!token)return null;const raw=CacheService.getScriptCache().get(sessionKey(token));if(!raw)return null;try{return JSON.parse(raw);}catch(e){return null;}}
function deleteSession(token){if(token)CacheService.getScriptCache().remove(sessionKey(token));}
function withAuth(p,fn){const ctx=getSession(p.token);if(!ctx)throw new Error('انتهت جلسة الدخول أو أن بيانات الدخول غير صالحة.');return fn(ctx);}
function requireAdmin(ctx){if(!ctx||ctx.role!=='admin')throw new Error('هذه العملية متاحة للإدارة فقط.');return true;}
function requireTeacherOrAdmin(ctx){if(!ctx||['teacher','admin'].indexOf(ctx.role)<0)throw new Error('هذه العملية متاحة للمعلمين والإدارة فقط.');return true;}
function login(p){
  setupSheets(); const username = normalizeText(p.username);
  const password = String(p.password || '');
  const expected = normalizeText(p.expectedRole || p.role);
  if (!username || !password) {
    return {success:false, message:'اسم المستخدم وكلمة المرور مطلوبان.'};
  }
  if (expected && ['admin','teacher','parent'].indexOf(expected) < 0) {
    return {success:false, message:'نوع الحساب غير صالح.'};
  }
  const hp=hashPassword(password);
  if(expected==='parent') return loginParentAccount(username,hp);
  const sh=getSpreadsheet().getSheetByName(SHEET_USERS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh);
  for(let i=1;i<v.length;i++){
    const row=v[i],u=normalizeText(col(row,m,'اسم المستخدم'));
    if(normalizeKey(u)!==normalizeKey(username))continue;
    const status=normalizeText(col(row,m,'الحالة'))||'نشط';
    const role=normalizeText(col(row,m,'الصلاحية'));
    if(status!=='نشط')return {success:false,message:'هذا الحساب غير نشط.'};
    if(expected&&role!==expected)return {success:false,message:'نوع الحساب لا يطابق صفحة الدخول المختارة.'};
    if(normalizeText(col(row,m,'كلمة المرور'))!==hp)return {success:false,message:'اسم المستخدم أو كلمة المرور غير صحيحة.'};
    let teacherId=String(col(row,m,'معرف المعلم')||'');
    let teacherName=normalizeText(col(row,m,'اسم المعلم'));
    if(role==='teacher' && (!teacherId || !teacherName)){
      const ts=getTeachers({role:'admin'}).teachers;
      const tt=ts.find(function(x){return normalizeKey(x.name)===normalizeKey(teacherName||u);});
      if(tt){teacherId=tt.id;teacherName=tt.name;}
    }
    const user={id:String(col(row,m,'معرف المستخدم')||''),username:u,role:role,name:teacherName||(role==='admin'?'الإدارة':u),teacherId:teacherId,mustChangePassword:normalizeText(col(row,m,'يجب تغيير كلمة المرور'))==='نعم'};
    return {success:true,message:'تم تسجيل الدخول بنجاح.',token:createSession(user),user:user};
  }
  return {success:false,message:'اسم المستخدم أو كلمة المرور غير صحيحة.'};
}
function logout(p){deleteSession(p.token);return {success:true,message:'تم تسجيل الخروج.'};}

function initializeSystem(){
  invalidateDataCache();
  setupSheets();
  const sh=getSpreadsheet().getSheetByName(SHEET_USERS);
  const teachers=getTeachers({role:'admin'}).teachers||[];
  const teacher=teachers.find(function(t){return normalizeKey(t.name)==='أمين';})||teachers[0];
  const now=new Date();
  const rows=sh.getDataRange().getValues();
  let map=getHeaderMap(sh);
  if(map['يجب تغيير كلمة المرور']===undefined){sh.getRange(1,sh.getLastColumn()+1).setValue('يجب تغيير كلمة المرور');map=getHeaderMap(sh);}

  let adminFound=false;
  let teacherFound=false;

  for(let i=1;i<rows.length;i++){
    const username=normalizeKey(col(rows[i],map,'اسم المستخدم'));
    if(username==='admin'){
      adminFound=true;
      if(normalizeText(col(rows[i],map,'الحالة'))!=='نشط') sh.getRange(i+1,map['الحالة']+1).setValue('نشط');
      if(normalizeText(col(rows[i],map,'كلمة المرور'))!==hashPassword('ChangeMe@123')) sh.getRange(i+1,map['كلمة المرور']+1).setValue(hashPassword('ChangeMe@123'));
      if(map['يجب تغيير كلمة المرور']!==undefined) sh.getRange(i+1,map['يجب تغيير كلمة المرور']+1).setValue('نعم');
    }
    if(username==='amin'){
      teacherFound=true;
      if(teacher){
        sh.getRange(i+1,map['معرف المعلم']+1).setValue(teacher.id);
        sh.getRange(i+1,map['اسم المعلم']+1).setValue(teacher.name);
      }
      sh.getRange(i+1,map['الصلاحية']+1).setValue('teacher');
      sh.getRange(i+1,map['الحالة']+1).setValue('نشط');
      sh.getRange(i+1,map['كلمة المرور']+1).setValue(hashPassword('ChangeMe@123'));
      if(map['يجب تغيير كلمة المرور']!==undefined) sh.getRange(i+1,map['يجب تغيير كلمة المرور']+1).setValue('نعم');
    }
  }

  if(!adminFound){
    sh.appendRow([generateId('USR'),'admin',hashPassword('ChangeMe@123'),'admin','','الإدارة','نشط',now,'نعم']);
  }

  if(!teacherFound && teacher){
    sh.appendRow([generateId('USR'),'amin',hashPassword('ChangeMe@123'),'teacher',teacher.id,teacher.name,'نشط',now,'نعم']);
  }

  return {
    success:true,
    message: teacher
      ? 'تم تجهيز حساب الإدارة وحساب المعلم أمين وربط حساب أمين بالمعلم الصحيح. كلمة المرور الافتراضية: ChangeMe@123'
      : 'تم تجهيز حساب الإدارة، لكن لم يوجد أي معلم لإنشاء حساب amin. أضف معلماً أولاً ثم شغّل repairInitialAccounts.'
  };
}

function repairInitialAccounts(){
  invalidateDataCache();
  setupSheets();
  const ss=getSpreadsheet();
  const userSheet=ss.getSheetByName(SHEET_USERS);
  const teacherSheet=ss.getSheetByName(SHEET_TEACHERS);
  const um=getHeaderMap(userSheet);
  const tv=teacherSheet.getDataRange().getValues();
  const tm=getHeaderMap(teacherSheet);

  let teacher=null;
  for(let i=1;i<tv.length;i++){
    const name=normalizeText(col(tv[i],tm,'الاسم'));
    if(!name)continue;
    if(normalizeKey(name)==='أمين' || normalizeKey(name)==='amin'){
      teacher={id:String(i+1),name:name};
      break;
    }
  }
  if(!teacher && tv.length>1){
    for(let i=1;i<tv.length;i++){
      const name=normalizeText(col(tv[i],tm,'الاسم'));
      if(name){teacher={id:String(i+1),name:name};break;}
    }
  }

  if(!teacher){
    return {success:false,message:'لم يتم العثور على أي معلم في ورقة المعلمين. أضف المعلم أمين أولاً ثم أعد المحاولة.'};
  }

  const values=userSheet.getDataRange().getValues();
  let aminRow=-1;
  let adminRow=-1;
  for(let i=1;i<values.length;i++){
    const u=normalizeKey(col(values[i],um,'اسم المستخدم'));
    if(u==='amin')aminRow=i+1;
    if(u==='admin')adminRow=i+1;
  }

  if(adminRow===-1){
    userSheet.appendRow([generateId('USR'),'admin',hashPassword('ChangeMe@123'),'admin','','الإدارة','نشط',new Date(),'نعم']);
  }else{
    userSheet.getRange(adminRow,um['كلمة المرور']+1).setValue(hashPassword('ChangeMe@123'));
    userSheet.getRange(adminRow,um['الصلاحية']+1).setValue('admin');
    userSheet.getRange(adminRow,um['الحالة']+1).setValue('نشط');if(um['يجب تغيير كلمة المرور']!==undefined)userSheet.getRange(adminRow,um['يجب تغيير كلمة المرور']+1).setValue('نعم');
  }

  if(aminRow===-1){
    userSheet.appendRow([generateId('USR'),'amin',hashPassword('ChangeMe@123'),'teacher',teacher.id,teacher.name,'نشط',new Date(),'نعم']);
  }else{
    userSheet.getRange(aminRow,um['كلمة المرور']+1).setValue(hashPassword('ChangeMe@123'));
    userSheet.getRange(aminRow,um['الصلاحية']+1).setValue('teacher');
    userSheet.getRange(aminRow,um['معرف المعلم']+1).setValue(teacher.id);
    userSheet.getRange(aminRow,um['اسم المعلم']+1).setValue(teacher.name);
    userSheet.getRange(aminRow,um['الحالة']+1).setValue('نشط');if(um['يجب تغيير كلمة المرور']!==undefined)userSheet.getRange(aminRow,um['يجب تغيير كلمة المرور']+1).setValue('نعم');
  }

  return {success:true,message:'تم إصلاح حساب amin بنجاح وربطه بالمعلم: '+teacher.name+'. اسم المستخدم: amin، كلمة المرور: ChangeMe@123'};
}

function createTeacherAccountAmin(){
  return repairInitialAccounts();
}


/* ========================= المعلمون ========================= */
function getTeachers(ctx){
  requireTeacherOrAdmin(ctx);
  const sh=getRows(SHEET_TEACHERS),v=sh.values,m=getHeaderMap(sh.sh),a=[];
  for(let i=1;i<v.length;i++){
    const name=normalizeText(col(v[i],m,'الاسم'));if(!name)continue;
    const item={id:String(i+1),name:name,birth:String(col(v[i],m,'المواليد')||''),phone:String(col(v[i],m,'رقم الهاتف')||''),education:String(col(v[i],m,'التحصيل العلمي')||''),notes:String(col(v[i],m,'ملاحظات')||'')};
    if(ctx&&ctx.role==='teacher'&&String(item.id)!==String(ctx.teacherId))continue;
    a.push(item);
  }
  return {success:true,teachers:a};
}
function getTeacher(ctx,id){requireTeacherOrAdmin(ctx);const r=getTeachers(ctx);const t=r.teachers.find(function(x){return String(x.id)===String(id)});return t?{success:true,teacher:t}:{success:false,message:'لم يتم العثور على المعلم.'};}
function saveTeacher(p){
  invalidateDataCache();
  setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_TEACHERS);const name=normalizeText(p.name);if(!name)return {success:false,message:'اسم المعلم مطلوب.'};
  const v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++)if(normalizeKey(v[i][0])===normalizeKey(name))return {success:false,message:'المعلم مسجل مسبقاً.'};
  sh.appendRow([name,normalizeText(p.birth),normalizeText(p.phone),normalizeText(p.education),normalizeText(p.notes)]);return {success:true,message:'تم تسجيل المعلم بنجاح.'};
}

/* ========================= الحلقات ========================= */
function getCircles(ctx){
  requireTeacherOrAdmin(ctx);
  const sh=getRows(SHEET_CIRCLES),v=sh.values,m=getHeaderMap(sh.sh),a=[];
  for(let i=1;i<v.length;i++){const id=normalizeText(col(v[i],m,'معرف الحلقة')),name=normalizeText(col(v[i],m,'اسم الحلقة'));if(!name)continue;const status=normalizeText(col(v[i],m,'الحالة'))||'نشطة';if(ctx&&ctx.role==='teacher'&&ctx.teacherId&&String(col(v[i],m,'معرف المعلم'))!==String(ctx.teacherId))continue;a.push({id:id||String(i+1),name:name,teacherId:String(col(v[i],m,'معرف المعلم')||''),teacherName:String(col(v[i],m,'اسم المعلم')||''),createdAt:formatDateValue(col(v[i],m,'تاريخ الإنشاء')),status:status});}
  return {success:true,circles:a};
}
function saveCircle(p){
  invalidateDataCache();
  setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_CIRCLES),name=normalizeText(p.name),teacherId=normalizeText(p.teacherId);if(!name||!teacherId)return {success:false,message:'اسم الحلقة والمعلم مطلوبان.'};
  const teachers=getTeachers({role:'admin'}).teachers,teacher=teachers.find(function(t){return String(t.id)===String(teacherId)});if(!teacher)return {success:false,message:'المعلم المحدد غير موجود.'};
  const existing=getCircles({role:'admin'}).circles;if(existing.some(function(c){return normalizeKey(c.name)===normalizeKey(name)}))return {success:false,message:'اسم الحلقة مستخدم مسبقاً.'};
  sh.appendRow([generateId('CIR'),name,teacher.id,teacher.name,new Date(),'نشطة']);return {success:true,message:'تم إنشاء الحلقة بنجاح.'};
}

/* ========================= الطلاب ========================= */
function rawStudents(){
  const sh=getRows(SHEET_STUDENTS),v=sh.values,m=getHeaderMap(sh.sh),a=[];
  // Build the circle lookup directly from the cached sheet rows. This avoids
  // calling getCircles() for every student and makes the authoritative teacher
  // relationship come from the student's current circle.
  const circleRows=getRows(SHEET_CIRCLES).values,circleMapById={},circleMapByName={};
  if(circleRows.length){
    const cm=getHeaderMap(getRows(SHEET_CIRCLES).sh);
    for(let i=1;i<circleRows.length;i++){
      const cid=normalizeText(col(circleRows[i],cm,'معرف الحلقة')),cn=normalizeText(col(circleRows[i],cm,'اسم الحلقة'));
      if(!cid&&!cn)continue;
      const c={id:cid||String(i+1),name:cn,teacherId:String(col(circleRows[i],cm,'معرف المعلم')||''),teacherName:normalizeText(col(circleRows[i],cm,'اسم المعلم')),status:normalizeText(col(circleRows[i],cm,'الحالة'))||'نشطة'};
      if(cid)circleMapById[cid]=c;if(cn)circleMapByName[normalizeKey(cn)]=c;
    }
  }
  for(let i=1;i<v.length;i++){
    const id=normalizeText(col(v[i],m,'معرف الطالب')),name=normalizeText(col(v[i],m,'الاسم'));if(!id||!name)continue;
    let circleId=String(col(v[i],m,'معرف الحلقة')||''),circleName=String(col(v[i],m,'اسم الحلقة')||'');
    const linked=(circleId&&circleMapById[circleId])||(!circleId&&circleName&&circleMapByName[normalizeKey(circleName)])||circleMapByName[normalizeKey(circleName)];
    // Circle data is authoritative for teacher ownership.
    let teacherId=linked?String(linked.teacherId):String(col(v[i],m,'معرف المعلم')||'');
    let teacherName=linked?String(linked.teacherName||''):String(col(v[i],m,'اسم المعلم')||'');
    if(linked){circleId=linked.id;circleName=linked.name;}
    a.push({id:id,name:name,fatherName:String(col(v[i],m,'اسم الأب')||''),birth:String(col(v[i],m,'المواليد')||''),address:String(col(v[i],m,'العنوان')||''),guardian:String(col(v[i],m,'الولي')||col(v[i],m,'اسم الولي')||''),guardianRelation:String(col(v[i],m,'صلة الولي')||''),guardianPhone:String(col(v[i],m,'رقم هاتف الولي')||''),circleId:circleId,circleName:circleName,teacherId:teacherId,teacherName:teacherName,plan:String(col(v[i],m,'الخطة/رقم الجزء')||col(v[i],m,'الخطة')||col(v[i],m,'الجزء')||''),registrationDate:formatDateValue(col(v[i],m,'تاريخ التسجيل')),status:normalizeText(col(v[i],m,'الحالة'))||'نشط',mustChangePassword:normalizeText(col(v[i],m,'يجب تغيير كلمة المرور'))==='نعم'});
  }
  return a;
}
function getStudents(ctx){
  let a=rawStudents();
  if(ctx&&ctx.role==='teacher'){
    if(!ctx.teacherId)return {success:true,students:[]};
    a=a.filter(function(s){return String(s.teacherId)===String(ctx.teacherId);});
  }
  if(ctx&&ctx.role==='parent'){
    const ids=getParentStudentIds(ctx.parentId);a=a.filter(function(s){return !!ids[String(s.id)]});
  }
  return {success:true,students:a};
}
function getStudentForContext(ctx,id){const s=getStudents(ctx).students.find(function(x){return String(x.id)===String(id)});return s?{success:true,student:s}:{success:false,message:'لم يتم العثور على الطالب أو لا تملك صلاحية الوصول إليه.'};}
function assertStudent(ctx,id){const r=getStudentForContext(ctx,id);if(!r.success)throw new Error(r.message);return r.student;}
function saveStudentForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();
  if(ctx.role==='teacher'){
    if(!ctx.teacherId)return {success:false,message:'حساب المعلم غير مرتبط بمعلم.'};
    p.teacherId=ctx.teacherId;
  }
  setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_STUDENTS);const name=normalizeText(p.name),father=normalizeText(p.fatherName),circleId=normalizeText(p.circleId),plan=normalizeNumberText(p.plan||p.part);
  if(!name||!father||!circleId||!plan)return {success:false,message:'الاسم واسم الأب والحلقة والجزء مطلوبة.'};
  if(Number(plan)<1||Number(plan)>30)return {success:false,message:'الجزء يجب أن يكون بين 1 و30.'};
  const all=rawStudents();if(all.some(function(s){return normalizeKey(s.name)===normalizeKey(name)&&normalizeKey(s.fatherName)===normalizeKey(father)}))return {success:false,message:'هذا الطالب مسجل مسبقاً.'};
  const circles=getCircles({role:'admin'}).circles;const circle=circles.find(function(c){return String(c.id)===String(circleId)});if(!circle)return {success:false,message:'الحلقة المحددة غير موجودة.'};
  if(ctx.role==='teacher'&&String(circle.teacherId)!==String(ctx.teacherId))return {success:false,message:'لا يمكنك تسجيل طالب في حلقة ليست تابعة لك.'};
  const shTeachers=getTeachers({role:'admin'}).teachers;const teacher=shTeachers.find(function(t){return String(t.id)===String(circle.teacherId)});
  const id=generateId('ST');sh.appendRow([id,name,father,normalizeText(p.birth),normalizeText(p.address),normalizeText(p.guardian||p.guardianName),normalizeText(p.guardianRelation),normalizeText(p.guardianPhone),circle.id,circle.name,circle.teacherId,circle.teacherName||teacher?.name||'',plan,new Date(),'نشط']);
  createOrUpdateStudentPlan(id,name,plan,{startDate:p.planStartDate||getToday(),targetDate:p.planTargetDate||'',dailyNew:p.dailyNew||1,dailyReview:p.dailyReview||2,studyDays:p.studyDays||'السبت، الأحد، الإثنين، الثلاثاء، الأربعاء، الخميس',status:'نشطة'});
  writeAudit(ctx,'إضافة طالب','إضافة الطالب '+name+' وخطة الجزء '+plan);
  return {success:true,message:'تم تسجيل الطالب وخطة الحفظ بنجاح.',studentId:id};
}
function findRowById(sh,id,headerName){const v=sh.getDataRange().getValues(),m=getHeaderMap(sh);if(m[headerName]===undefined)return -1;for(let i=1;i<v.length;i++)if(String(v[i][m[headerName]]||'')===String(id))return i+1;return -1;}
function updateStudentForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();
  const s=assertStudent(ctx,p.studentId);const name=normalizeText(p.name),father=normalizeText(p.fatherName),circleId=normalizeText(p.circleId),plan=normalizeNumberText(p.plan||p.part);if(!name||!father||!circleId||!plan)return {success:false,message:'الاسم واسم الأب والحلقة والجزء مطلوبة.'};if(Number(plan)<1||Number(plan)>30)return {success:false,message:'الجزء يجب أن يكون بين 1 و30.'};
  const circles=getCircles({role:'admin'}).circles,circle=circles.find(c=>String(c.id)===String(circleId));if(!circle)return {success:false,message:'الحلقة المحددة غير موجودة.'};if(ctx.role==='teacher'&&String(circle.teacherId)!==String(ctx.teacherId))return {success:false,message:'لا يمكنك نقل الطالب إلى حلقة ليست تابعة لك.'};
  const all=rawStudents();if(all.some(x=>String(x.id)!==String(s.id)&&normalizeKey(x.name)===normalizeKey(name)&&normalizeKey(x.fatherName)===normalizeKey(father)))return {success:false,message:'يوجد طالب آخر بنفس الاسم واسم الأب.'};
  const sh=getSpreadsheet().getSheetByName(SHEET_STUDENTS),row=findRowById(sh,s.id,'معرف الطالب');if(row<0)return {success:false,message:'لم يتم العثور على سجل الطالب.'};const m=getHeaderMap(sh);const set=function(h,val){if(m[h]!==undefined)sh.getRange(row,m[h]+1).setValue(val)};
  set('الاسم',name);set('اسم الأب',father);set('المواليد',normalizeText(p.birth));set('العنوان',normalizeText(p.address));set('الولي',normalizeText(p.guardian));set('صلة الولي',normalizeText(p.guardianRelation));set('رقم هاتف الولي',normalizeText(p.guardianPhone));set('معرف الحلقة',circle.id);set('اسم الحلقة',circle.name);set('معرف المعلم',circle.teacherId);set('اسم المعلم',circle.teacherName);set('الخطة/رقم الجزء',plan);set('الحالة',normalizeText(p.status)||s.status||'نشط');
  createOrUpdateStudentPlan(s.id,name,plan,{startDate:p.planStartDate||getToday(),targetDate:p.planTargetDate||'',dailyNew:p.dailyNew||1,dailyReview:p.dailyReview||2,studyDays:p.studyDays||'',status:'نشطة'});writeAudit(ctx,'تعديل طالب','تعديل بيانات '+name+' وخطة الجزء '+plan);return {success:true,message:'تم تحديث بيانات الطالب وخطته بنجاح.'};
}

/* ========================= السجلات ========================= */
const DATA_CACHE_TTL=60;
function dataCacheKey(sheetName){return 'QDATA_V11_1_'+sheetName;}
function invalidateDataCache(){try{const c=CacheService.getScriptCache();[SHEET_TEACHERS,SHEET_CIRCLES,SHEET_STUDENTS,SHEET_ATTENDANCE,SHEET_MEMORIZATION,SHEET_BEHAVIOR,SHEET_NOTES,SHEET_QURAN,SHEET_USERS,SHEET_PLANS,SHEET_AUDIT,SHEET_PARENT_ACCOUNTS,SHEET_GOALS].forEach(function(n){c.remove(dataCacheKey(n));});}catch(e){}}
function getRows(sheetName){
  const ss=getSpreadsheet(),sh=ss.getSheetByName(sheetName);
  if(!sh)throw new Error('ورقة البيانات غير موجودة: '+sheetName);
  const cache=CacheService.getScriptCache(),key=dataCacheKey(sheetName);
  try{const hit=cache.get(key);if(hit){const parsed=JSON.parse(hit);if(Array.isArray(parsed))return {sh:sh,values:parsed};}}catch(e){}
  const values=sh.getDataRange().getValues();
  try{cache.put(key,JSON.stringify(values),DATA_CACHE_TTL);}catch(e){}
  return {sh:sh,values:values};
}
function getAttendanceForContext(ctx,id){assertStudent(ctx,id);const d=getRows(SHEET_ATTENDANCE),a=[];for(let i=1;i<d.values.length;i++){const r=d.values[i];if(String(r[1])!==String(id))continue;a.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),circleId:String(r[3]||''),date:formatDateValue(r[4]),status:String(r[5]||''),notes:String(r[6]||'')});}a.reverse();return {success:true,attendance:a};}
function getMemorizationForContext(ctx,id){assertStudent(ctx,id);const d=getRows(SHEET_MEMORIZATION),a=[];for(let i=1;i<d.values.length;i++){const r=d.values[i];if(String(r[1])!==String(id))continue;a.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),part:String(r[3]||''),page:String(r[4]||''),rating:String(r[5]||''),notes:String(r[6]||''),date:formatDateValue(r[7]),type:String(r[9]||'')});}a.reverse();return {success:true,memorization:a};}
function getBehaviorForContext(ctx,id){assertStudent(ctx,id);const d=getRows(SHEET_BEHAVIOR),a=[];for(let i=1;i<d.values.length;i++){const r=d.values[i];if(String(r[1])!==String(id))continue;a.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),date:formatDateValue(r[3]),discipline:String(r[4]||''),teacherRespect:String(r[5]||''),peersRespect:String(r[6]||''),prayer:String(r[7]||''),cleanliness:String(r[8]||''),homework:String(r[9]||''),notes:String(r[10]||'')});}a.reverse();return {success:true,behavior:a};}
function getNotesForContext(ctx,id){assertStudent(ctx,id);const d=getRows(SHEET_NOTES),a=[];for(let i=1;i<d.values.length;i++){const r=d.values[i];if(String(r[1])!==String(id))continue;a.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),date:formatDateValue(r[3]),notes:String(r[4]||'')});}a.reverse();return {success:true,notes:a};}
function getStudentTrackingForContext(ctx,id){return {success:true,student:assertStudent(ctx,id),attendance:getAttendanceForContext(ctx,id).attendance,memorization:getMemorizationForContext(ctx,id).memorization,behavior:getBehaviorForContext(ctx,id).behavior,notes:getNotesForContext(ctx,id).notes};}

function saveAttendanceForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();const s=assertStudent(ctx,p.studentId),status=normalizeText(p.status),date=normalizeText(p.date)||getToday(),notes=normalizeText(p.notes);if(!status)return {success:false,message:'يجب اختيار حالة الحضور.'};const sh=getRows(SHEET_ATTENDANCE).sh,v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++)if(String(v[i][1])===String(s.id)&&formatDateValue(v[i][4])===date){sh.getRange(i+1,6,1,2).setValues([[status,notes]]);refreshStudentGoals(s.id);return {success:true,message:'تم تحديث الحضور بنجاح.'};}sh.appendRow([generateId('ATT'),s.id,s.name,s.circleId,date,status,notes,new Date()]);refreshStudentGoals(s.id);return {success:true,message:'تم تسجيل الحضور بنجاح.'};}
function getStudentPlanForContext(ctx,id){
  const s=assertStudent(ctx,id);
  return {success:true,studentId:s.id,studentName:s.name,plan:String(s.plan||'')};
}

function getPlanPagesForContext(ctx,id){
  const s=assertStudent(ctx,id);
  const plan=normalizeText(s.plan);
  if(!plan || !/^\d+$/.test(plan)) return {success:true,student:s,plan:plan,pages:[]};
  const part=String(Number(plan));
  const q=getQuran().quran||[];
  const history=getMemorizationForContext(ctx,id).memorization||[];
  const latest={};
  history.forEach(function(r){if(!latest[String(r.page)])latest[String(r.page)]=r;});
  const pages=q.filter(function(x){return sameNumber(x.part,part);}).map(function(x){
    const h=latest[String(x.page)];
    const rating=h?Number(h.rating||0):0;
    return {
      page:String(x.page||''),
      part:String(x.part||''),
      surah:String(x.surah||''),
      surahNumber:String(x.surahNumber||''),
      fromAyah:String(x.fromAyah||''),
      toAyah:String(x.toAyah||''),
      reviewed:!!h,
      lastRating:h?String(h.rating||''):'',
      lastDate:h?String(h.date||''):'',
      status:h?(rating>=4?'متقن':'يحتاج مراجعة'):'لم يُراجع'
    };
  });
  return {success:true,student:s,plan:part,pages:pages};
}


function getPlanProgressForContext(ctx,id){
  const s=assertStudent(ctx,id);
  const plan=normalizeText(s.plan);
  if(!plan || !/^\d+$/.test(plan)){
    return {success:true,student:s,plan:'',totalPages:0,reviewedPages:0,masteredPages:0,remainingPages:0,percent:0,pages:[]};
  }
  const part=String(Number(plan));
  const q=getQuran().quran||[];
  const pages=q.filter(function(x){return sameNumber(x.part,part);});
  const history=getMemorizationForContext(ctx,id).memorization||[];
  const byPage={};
  history.forEach(function(r){
    if(!byPage[String(r.page)])byPage[String(r.page)]=[];
    byPage[String(r.page)].push(r);
  });
  const list=pages.map(function(p){
    const h=byPage[String(p.page)]||[];
    const last=h.length?h[0]:null;
    const rating=last?Number(last.rating||0):0;
    return {
      page:String(p.page||''),
      part:String(p.part||part),
      surah:String(p.surah||''),
      surahNumber:String(p.surahNumber||''),
      fromAyah:String(p.fromAyah||''),
      toAyah:String(p.toAyah||''),
      reviewed:h.length>0,
      mastered:rating>=4,
      lastRating:last?String(last.rating||''):'',
      lastDate:last?String(last.date||''):'',
      status:h.length?(rating>=4?'متقن':'يحتاج مراجعة'):'لم يُراجع'
    };
  });
  const reviewed=list.filter(function(x){return x.reviewed}).length;
  const mastered=list.filter(function(x){return x.mastered}).length;
  const total=list.length;
  return {
    success:true,student:s,plan:part,totalPages:total,reviewedPages:reviewed,
    masteredPages:mastered,remainingPages:Math.max(0,total-reviewed),
    percent:total?Math.round((mastered/total)*100):0,pages:list
  };
}

function saveMemorizationForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();
  const s=assertStudent(ctx,p.studentId);
  const part=normalizeText(p.part);
  const page=normalizeText(p.page);
  const rating=normalizeText(p.rating);
  const notes=normalizeText(p.notes);
  const type=normalizeText(p.type)||'حفظ جديد';
  const date=normalizeText(p.date)||getToday();

  if(!part||!page||!rating)return {success:false,message:'الجزء والصفحة والتقييم مطلوبة.'};
  if(Number(page)<1||Number(page)>604)return {success:false,message:'رقم الصفحة يجب أن يكون بين 1 و604.'};

  // The selected part must match the student's registered plan.
  if(String(Number(part))!==String(Number(s.plan))){
    return {success:false,message:'لا يمكن تسجيل هذه الصفحة لأنها خارج خطة الطالب الحالية (الجزء '+s.plan+').'};
  }

  // Verify that the page belongs to the selected part according to the Quran reference sheet.
  const q=getQuran().quran||[];
  const ref=q.find(function(x){return String(x.page)===String(page);});
  if(ref && String(Number(ref.part))!==String(Number(part))){
    return {success:false,message:'الصفحة المحددة لا تنتمي إلى الجزء المختار حسب جدول القرآن.'};
  }

  const sh=getRows(SHEET_MEMORIZATION).sh;
  const v=sh.getDataRange().getValues();
  for(let i=1;i<v.length;i++){
    if(String(v[i][1])===String(s.id)&&String(v[i][3])===part&&String(v[i][4])===page&&formatDateValue(v[i][7])===date){
      sh.getRange(i+1,6,1,2).setValues([[rating,notes]]);if(sh.getLastColumn()>=10)sh.getRange(i+1,10).setValue(type);
      const attendanceResult=saveAttendanceForContext(ctx,{studentId:s.id,date:date,status:'حاضر',notes:'تم تسجيل الحضور تلقائياً عند تسجيل التسميع/الحفظ.'});
      writeAudit(ctx,'تحديث تسميع','الطالب '+s.name+'، الجزء '+part+'، الصفحة '+page+'، التقييم '+rating);
      refreshStudentGoals(s.id);return {success:true,message:attendanceResult.success?'تم تحديث التقييم وتأكيد حضور الطالب تلقائياً.':'تم تحديث التقييم، لكن تعذر تأكيد الحضور: '+attendanceResult.message,attendanceAutoRecorded:attendanceResult.success};
    }
  }
  sh.appendRow([generateId('MEM'),s.id,s.name,part,page,rating,notes,date,new Date(),type]);

  // تسجيل حضور الطالب تلقائياً عند تسجيل التسميع/الحفظ.
  // إذا كان هناك سجل غياب في نفس اليوم، يتم تحويله إلى حاضر لأن وجود سجل تسميع
  // يعني أن الطالب حضر فعلياً للتسميع.
  const attendanceResult=saveAttendanceForContext(ctx,{
    studentId:s.id,
    date:date,
    status:'حاضر',
    notes:'تم تسجيل الحضور تلقائياً عند تسجيل التسميع/الحفظ.'
  });
  if(!attendanceResult.success){
    return {success:true,message:'تم حفظ تقييم الصفحة، لكن تعذر تسجيل الحضور تلقائياً: '+attendanceResult.message,attendanceAutoRecorded:false};
  }
  refreshStudentGoals(s.id);writeAudit(ctx,'تسجيل تسميع','الطالب '+s.name+'، الجزء '+part+'، الصفحة '+page+'، التقييم '+rating);
  return {success:true,message:'تم حفظ تقييم الصفحة وتسجيل حضور الطالب تلقائياً.',attendanceAutoRecorded:true};
}


function refreshStudentGoals(studentId){
  try{
    setupSheets();const gsh=getSpreadsheet().getSheetByName(SHEET_GOALS),gv=gsh.getDataRange().getValues(),gm=getHeaderMap(gsh);const att=getRows(SHEET_ATTENDANCE).values,mem=getRows(SHEET_MEMORIZATION).values,beh=getRows(SHEET_BEHAVIOR).values;const today=getToday();
    for(let i=1;i<gv.length;i++){
      if(String(col(gv[i],gm,'معرف الطالب'))!==String(studentId)||normalizeText(col(gv[i],gm,'الحالة'))!=='نشط')continue;
      const type=normalizeText(col(gv[i],gm,'نوع الهدف'))||'حفظ',start=formatDateValue(col(gv[i],gm,'تاريخ البداية')),end=formatDateValue(col(gv[i],gm,'التاريخ المستهدف'))||today,within=function(d){return (!start||d>=start)&&(!end||d<=end)},target=Number(col(gv[i],gm,'القيمة المستهدفة')||0);let current=0;
      if(type==='حضور') current=att.filter(function(r){return String(r[1])===String(studentId)&&within(formatDateValue(r[4]))&&String(r[5])==='حاضر'}).length;
      else if(type==='مراجعة') current=mem.filter(function(r){return String(r[1])===String(studentId)&&within(formatDateValue(r[7]))&&normalizeText(r[9])==='مراجعة'}).length;
      else if(type==='حفظ') current=(function(){const seen={};mem.forEach(function(r){if(String(r[1])===String(studentId)&&within(formatDateValue(r[7]))&&normalizeText(r[9])!=='مراجعة')seen[String(r[3])+'-'+String(r[4])]=true});return Object.keys(seen).length})();
      else if(type==='سلوك'){const vals=[];beh.forEach(function(r){if(String(r[1])===String(studentId)&&within(formatDateValue(r[3])))[4,5,6,7,8,9].forEach(function(ix){if(Number(r[ix]))vals.push(Number(r[ix]));});});current=avg(vals);}
      if(target>0&&current>target&&type==='سلوك')current=target;
      if(gm['القيمة الحالية']!==undefined)gsh.getRange(i+1,gm['القيمة الحالية']+1).setValue(current);
      if(gm['الحالة']!==undefined&&target>0&&current>=target)gsh.getRange(i+1,gm['الحالة']+1).setValue('مكتمل');
    }
  }catch(e){}
}

function saveBehaviorForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();const s=assertStudent(ctx,p.studentId),date=normalizeText(p.date)||getToday(),fields=['discipline','teacherRespect','peersRespect','prayer','cleanliness','homework'];const vals=fields.map(function(k){return normalizeText(p[k])});if(vals.some(function(x){return !x}))return {success:false,message:'يرجى إدخال درجات المجالات الستة.'};const sh=getRows(SHEET_BEHAVIOR).sh,v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++)if(String(v[i][1])===String(s.id)&&formatDateValue(v[i][3])===date){sh.getRange(i+1,5,1,7).setValues([[].concat(vals,[normalizeText(p.notes)])]);refreshStudentGoals(s.id);return {success:true,message:'تم تحديث تقييم السلوك.'};}sh.appendRow([generateId('BEH'),s.id,s.name,date].concat(vals,[normalizeText(p.notes),new Date()]));refreshStudentGoals(s.id);return {success:true,message:'تم حفظ تقييم السلوك.'};}
function saveNoteForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();const s=assertStudent(ctx,p.studentId),date=normalizeText(p.date)||getToday(),notes=normalizeText(p.notes);if(!notes)return {success:false,message:'يرجى كتابة الملاحظة.'};getSpreadsheet().getSheetByName(SHEET_NOTES).appendRow([generateId('NOTE'),s.id,s.name,date,notes,new Date()]);refreshStudentGoals(s.id);return {success:true,message:'تم حفظ ملاحظة المعلم.'};}

/* ========================= القرآن ========================= */
function getQuran(){
  const ss=getSpreadsheet();
  let sh=ss.getSheetByName(SHEET_QURAN);
  if(!sh){
    const target=normalizeText(SHEET_QURAN);
    const candidate=ss.getSheets().find(function(x){return normalizeText(x.getName())===target;});
    if(candidate)sh=candidate;
  }
  if(!sh)return {success:true,quran:[],diagnostic:{sheetFound:false,rowCount:0,headers:[]}};
  const values=getRows(SHEET_QURAN).values;
  if(!values.length)return {success:true,quran:[],diagnostic:{sheetFound:true,rowCount:0,headers:[]}};
  const headers=values[0].map(function(x){return normalizeText(x);});
  let map=getHeaderMap(sh);
  const pageIdx=map['الصفحة']!==undefined?map['الصفحة']:0;
  const partIdx=map['الجزء']!==undefined?map['الجزء']:1;
  const surahIdx=map['السورة']!==undefined?map['السورة']:2;
  const surahNoIdx=map['رقم السورة']!==undefined?map['رقم السورة']:3;
  const fromIdx=map['من آية']!==undefined?map['من آية']:4;
  const toIdx=map['إلى آية']!==undefined?map['إلى آية']:5;
  const a=[];
  for(let i=1;i<values.length;i++){
    const r=values[i];
    const page=normalizeNumberText(r[pageIdx]);
    const part=normalizeNumberText(r[partIdx]);
    if(!page||!part)continue;
    a.push({page:page,part:part,surah:String(r[surahIdx]||''),surahNumber:normalizeNumberText(r[surahNoIdx]),fromAyah:normalizeNumberText(r[fromIdx]),toAyah:normalizeNumberText(r[toIdx])});
  }
  return {success:true,quran:a,diagnostic:{sheetFound:true,rowCount:Math.max(0,values.length-1),headers:headers,firstPage:a.length?a[0].page:'',firstPart:a.length?a[0].part:'',lastPage:a.length?a[a.length-1].page:'',parts:[...new Set(a.map(function(x){return x.part;}))]}};
}



/* ========================= الخطط والتحليلات ========================= */
function createOrUpdateStudentPlan(studentId,studentName,part,opt){
  invalidateDataCache();
  setupSheets(); const sh=getSpreadsheet().getSheetByName(SHEET_PLANS), v=sh.getDataRange().getValues();
  for(let i=1;i<v.length;i++) if(String(v[i][1])===String(studentId)){
    sh.getRange(i+1,3,1,9).setValues([[studentName,part,opt.startDate||'',opt.targetDate||'',opt.dailyNew||1,opt.dailyReview||2,opt.studyDays||'',opt.status||'نشطة',new Date()]]); return;
  }
  sh.appendRow([generateId('PLAN'),studentId,studentName,part,opt.startDate||getToday(),opt.targetDate||'',opt.dailyNew||1,opt.dailyReview||2,opt.studyDays||'',opt.status||'نشطة',new Date()]);
}
function getStudentPlanRecord(studentId){
 const sh=getSpreadsheet().getSheetByName(SHEET_PLANS),v=sh.getDataRange().getValues();
  for(let i=v.length-1;i>=1;i--) if(String(v[i][1])===String(studentId)) return {id:String(v[i][0]||''),studentId:String(v[i][1]||''),studentName:String(v[i][2]||''),part:normalizeNumberText(v[i][3]),startDate:formatDateValue(v[i][4]),targetDate:formatDateValue(v[i][5]),dailyNew:Number(v[i][6]||1),dailyReview:Number(v[i][7]||2),studyDays:String(v[i][8]||''),status:String(v[i][9]||'نشطة')};
  return null;
}
function saveStudentPlanForContext(ctx,p){
  requireTeacherOrAdmin(ctx);
  invalidateDataCache();
  const s=assertStudent(ctx,p.studentId); const part=normalizeNumberText(p.part||s.plan); if(!part||Number(part)<1||Number(part)>30)return {success:false,message:'الجزء يجب أن يكون بين 1 و30.'};
  const q=getQuran().quran||[]; if(q.length && !q.some(x=>sameNumber(x.part,part))) return {success:false,message:'الجزء المحدد غير موجود في جدول القرآن.'};
  const opt={startDate:normalizeText(p.startDate)||getToday(),targetDate:normalizeText(p.targetDate),dailyNew:Number(p.dailyNew||1),dailyReview:Number(p.dailyReview||2),studyDays:normalizeText(p.studyDays),status:normalizeText(p.status)||'نشطة'};
  createOrUpdateStudentPlan(s.id,s.name,part,opt);
  const sh=getSpreadsheet().getSheetByName(SHEET_STUDENTS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh); for(let i=1;i<v.length;i++) if(String(col(v[i],m,'معرف الطالب'))===String(s.id) && m['الخطة/رقم الجزء']!==undefined) sh.getRange(i+1,m['الخطة/رقم الجزء']+1).setValue(part);
  writeAudit(ctx,'تعديل خطة','الطالب '+s.name+'، الجزء '+part); return {success:true,message:'تم حفظ خطة الطالب.'};
}
function avg(nums){nums=nums.filter(function(x){return isFinite(x)});return nums.length?Math.round(nums.reduce(function(a,b){return a+b},0)/nums.length*100)/100:0;}
function getStudentProfileForContext(ctx,id,fromDate,toDate){
  const s=assertStudent(ctx,id), start=normalizeText(fromDate)||'', end=normalizeText(toDate)||'';
  const plan=getStudentPlanRecord(s.id)||{part:s.plan,startDate:s.registrationDate,targetDate:'',dailyNew:1,dailyReview:2,studyDays:'',status:'نشطة'};
  const inRange=function(d){return (!start||d>=start)&&(!end||d<=end)};
  const attRows=getRows(SHEET_ATTENDANCE).values, memRows=getRows(SHEET_MEMORIZATION).values, behRows=getRows(SHEET_BEHAVIOR).values, noteRows=getRows(SHEET_NOTES).values;
  const att=[],mem=[],beh=[],notes=[];
  for(let i=1;i<attRows.length;i++){const r=attRows[i];if(String(r[1])!==String(id))continue;const date=formatDateValue(r[4]);if(!inRange(date))continue;att.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),circleId:String(r[3]||''),date:date,status:String(r[5]||''),notes:String(r[6]||'')});}
  for(let i=1;i<memRows.length;i++){const r=memRows[i];if(String(r[1])!==String(id))continue;const date=formatDateValue(r[7]);if(!inRange(date))continue;mem.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),part:String(r[3]||''),page:String(r[4]||''),rating:String(r[5]||''),notes:String(r[6]||''),date:date,type:String(r[9]||'')});}
  for(let i=1;i<behRows.length;i++){const r=behRows[i];if(String(r[1])!==String(id))continue;const date=formatDateValue(r[3]);if(!inRange(date))continue;beh.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),date:date,discipline:String(r[4]||''),teacherRespect:String(r[5]||''),peersRespect:String(r[6]||''),prayer:String(r[7]||''),cleanliness:String(r[8]||''),homework:String(r[9]||''),notes:String(r[10]||'')});}
  for(let i=1;i<noteRows.length;i++){const r=noteRows[i];if(String(r[1])!==String(id))continue;const date=formatDateValue(r[3]);if(!inRange(date))continue;notes.push({id:String(r[0]||''),studentId:String(r[1]||''),studentName:String(r[2]||''),date:date,notes:String(r[4]||'')});}
  att.reverse();mem.reverse();beh.reverse();notes.reverse();
  const totalAtt=att.length,present=att.filter(x=>x.status==='حاضر').length,late=att.filter(x=>x.status==='متأخر').length;
  const ratings=mem.map(x=>Number(x.rating)).filter(Boolean), behaviorScores=[];beh.forEach(x=>['discipline','teacherRespect','peersRespect','prayer','cleanliness','homework'].forEach(k=>{const n=Number(x[k]);if(n)behaviorScores.push(n)}));
  // Calculate plan progress from the already loaded memorization rows to avoid duplicate sheet reads.
  const part=normalizeText(s.plan||plan.part);let progress={percent:0,totalPages:0,masteredPages:0,remainingPages:0};
  if(part && /^\d+$/.test(part)){
    const q=getQuran().quran||[], pages=q.filter(x=>sameNumber(x.part,part)), byPage={};
    mem.forEach(function(r){const k=String(r.page);if(!byPage[k])byPage[k]=[];byPage[k].push(r);});
    const mastered=pages.filter(function(pg){const h=byPage[String(pg.page)]||[];return h.length&&Number(h[0].rating||0)>=4}).length;
    progress={percent:pages.length?Math.round(mastered/pages.length*100):0,totalPages:pages.length,masteredPages:mastered,remainingPages:Math.max(0,pages.length-mastered)};
  }
  // Return the plan pages in the same request so the student workspace does not need a second round trip.
  const planPages=[];
  if(part && /^\d+$/.test(part)){
    const q2=getQuran().quran||[], latest={};
    mem.forEach(function(r){const k=String(r.page);if(!latest[k])latest[k]=r;});
    q2.filter(function(x){return sameNumber(x.part,part);}).forEach(function(x){
      const h=latest[String(x.page)], rating=h?Number(h.rating||0):0;
      planPages.push({page:String(x.page||''),part:String(x.part||part),surah:String(x.surah||''),surahNumber:String(x.surahNumber||''),fromAyah:String(x.fromAyah||''),toAyah:String(x.toAyah||''),reviewed:!!h,mastered:!!h&&rating>=4,lastRating:h?String(h.rating||''):'',lastDate:h?String(h.date||''):'',status:h?(rating>=4?'متقن':'يحتاج مراجعة'):'لم يُراجع'});
    });
  }
  const goals=getStudentGoalsForContext(ctx,s.id).goals||[];
  return {success:true,student:s,plan:plan,stats:{attendanceRate:totalAtt?Math.round(present/totalAtt*100):0,present:present,absent:att.filter(x=>x.status==='غائب').length,excused:att.filter(x=>x.status==='غائب بعذر').length,late:late,memorizationSessions:mem.length,averageRating:avg(ratings),behaviorAverage:avg(behaviorScores),progressPercent:progress.percent,totalPages:progress.totalPages,masteredPages:progress.masteredPages,remainingPages:progress.remainingPages},attendance:att,memorization:mem,behavior:beh,notes:notes,monthly:buildMonthlyStudentStats(att,mem,beh),planPages:planPages,goals:goals};
}
function buildMonthlyStudentStats(att,mem,beh){const map={}; function bucket(d){return String(d||'').slice(0,7)}; att.forEach(x=>{const k=bucket(x.date);if(!k)return;map[k]=map[k]||{month:k,present:0,absent:0,late:0,memorization:0,rating:[],behavior:[]};if(x.status==='حاضر')map[k].present++;else if(x.status==='متأخر')map[k].late++;else if(x.status.indexOf('غائب')===0)map[k].absent++;}); mem.forEach(x=>{const k=bucket(x.date);if(!k)return;map[k]=map[k]||{month:k,present:0,absent:0,late:0,memorization:0,rating:[],behavior:[]};map[k].memorization++;if(Number(x.rating))map[k].rating.push(Number(x.rating));}); beh.forEach(x=>{const k=bucket(x.date);if(!k)return;map[k]=map[k]||{month:k,present:0,absent:0,late:0,memorization:0,rating:[],behavior:[]};['discipline','teacherRespect','peersRespect','prayer','cleanliness','homework'].forEach(z=>{if(Number(x[z]))map[k].behavior.push(Number(x[z]))});}); return Object.keys(map).sort().reverse().map(k=>{const x=map[k];return {month:x.month,present:x.present,absent:x.absent,late:x.late,memorization:x.memorization,averageRating:avg(x.rating),behaviorAverage:avg(x.behavior)}});}
function getStudentReportForContext(ctx,id,fromDate,toDate){const p=getStudentProfileForContext(ctx,id,fromDate,toDate);if(!p.success)return p;return {success:true,reportDate:getToday(),student:p.student,plan:p.plan,stats:p.stats,monthly:p.monthly,attendance:p.attendance,memorization:p.memorization,behavior:p.behavior,notes:p.notes};}
function getCenterAnalytics(ctx,fromDate,toDate,circleId,teacherId){
  requireTeacherOrAdmin(ctx);
  const start=normalizeText(fromDate)||''; const end=normalizeText(toDate)||''; let students=getStudents(ctx).students; circleId=normalizeText(circleId);teacherId=normalizeText(teacherId);if(circleId)students=students.filter(function(s){return String(s.circleId)===circleId});if(teacherId)students=students.filter(function(s){return String(s.teacherId)===teacherId}); const ids={}; students.forEach(s=>ids[s.id]=s);
  const att=getRows(SHEET_ATTENDANCE).values.slice(1).filter(r=>ids[String(r[1]||'')]&&(!start||formatDateValue(r[4])>=start)&&(!end||formatDateValue(r[4])<=end));
  const mem=getRows(SHEET_MEMORIZATION).values.slice(1).filter(r=>ids[String(r[1]||'')]&&(!start||formatDateValue(r[7])>=start)&&(!end||formatDateValue(r[7])<=end));
  const beh=getRows(SHEET_BEHAVIOR).values.slice(1).filter(r=>ids[String(r[1]||'')]&&(!start||formatDateValue(r[3])>=start)&&(!end||formatDateValue(r[3])<=end));
  const present=att.filter(r=>String(r[5])==='حاضر').length; const ratings=mem.map(r=>Number(r[5])).filter(Boolean); const bs=[];beh.forEach(r=>[4,5,6,7,8,9].forEach(i=>{const n=Number(r[i]);if(n)bs.push(n)}));
  const byStudent=students.map(s=>{const aa=att.filter(r=>String(r[1])===String(s.id));const mm=mem.filter(r=>String(r[1])===String(s.id));return {id:s.id,name:s.name,circleName:s.circleName,attendanceRate:aa.length?Math.round(aa.filter(r=>String(r[5])==='حاضر').length/aa.length*100):0,memorization:mm.length,averageRating:avg(mm.map(r=>Number(r[5])))};}).sort((a,b)=>b.attendanceRate-a.attendanceRate);
  return {success:true,period:{from:start,to:end},summary:{students:students.length,attendanceRecords:att.length,present:present,absent:att.filter(r=>String(r[5])==='غائب').length,attendanceRate:att.length?Math.round(present/att.length*100):0,memorizationRecords:mem.length,averageRating:avg(ratings),behaviorAverage:avg(bs)},students:byStudent,monthly:buildMonthlyCenterStats(att,mem,beh)};
}
function buildMonthlyCenterStats(att,mem,beh){const map={};function bucket(d){return String(d||'').slice(0,7)};function ensure(k){if(!map[k])map[k]={month:k,present:0,absent:0,memorization:0,rating:[],behavior:[]};return map[k]};att.forEach(r=>{const k=bucket(formatDateValue(r[4]));if(!k)return;const x=ensure(k);if(String(r[5])==='حاضر')x.present++;if(String(r[5]).indexOf('غائب')===0)x.absent++;});mem.forEach(r=>{const k=bucket(formatDateValue(r[7]));if(!k)return;const x=ensure(k);x.memorization++;if(Number(r[5]))x.rating.push(Number(r[5]));});beh.forEach(r=>{const k=bucket(formatDateValue(r[3]));if(!k)return;const x=ensure(k);[4,5,6,7,8,9].forEach(i=>{if(Number(r[i]))x.behavior.push(Number(r[i]))});});return Object.keys(map).sort().map(k=>{const x=map[k];return {month:k,present:x.present,absent:x.absent,memorization:x.memorization,averageRating:avg(x.rating),behaviorAverage:avg(x.behavior)}});}
function writeAudit(ctx,action,details){invalidateDataCache();try{setupSheets();getSpreadsheet().getSheetByName(SHEET_AUDIT).appendRow([generateId('LOG'),ctx&&ctx.username||'',ctx&&ctx.role||'',action,details,new Date()]);}catch(e){}}


/* ========================= V11: أولياء الأمور والأهداف والمتابعة الذكية ========================= */
function getParentStudentIds(parentId){
  setupSheets();
  const sh=getSpreadsheet().getSheetByName(SHEET_PARENT_ACCOUNTS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh),ids={};
  for(let i=1;i<v.length;i++){
    if(String(col(v[i],m,'معرف حساب الولي'))!==String(parentId))continue;
    if(normalizeText(col(v[i],m,'الحالة'))!=='نشط')continue;
    String(col(v[i],m,'معرفات الطلاب')||'').split(/[,،\s]+/).map(function(x){return normalizeText(x)}).filter(Boolean).forEach(function(x){ids[x]=true});
  }
  return ids;
}
function loginParentAccount(username,hp){
  setupSheets();
  const sh=getSpreadsheet().getSheetByName(SHEET_PARENT_ACCOUNTS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh);
  for(let i=1;i<v.length;i++){
    const u=normalizeText(col(v[i],m,'اسم المستخدم'));
    if(normalizeKey(u)!==normalizeKey(username))continue;
    if(normalizeText(col(v[i],m,'الحالة'))!=='نشط')return {success:false,message:'حساب ولي الأمر غير نشط.'};
    if(normalizeText(col(v[i],m,'كلمة المرور'))!==hp)return {success:false,message:'اسم المستخدم أو كلمة المرور غير صحيحة.'};
    const parentId=String(col(v[i],m,'معرف حساب الولي')||'');
    const user={id:parentId,parentId:parentId,username:u,role:'parent',name:normalizeText(col(v[i],m,'اسم الولي'))||u,phone:normalizeText(col(v[i],m,'رقم الهاتف')),mustChangePassword:normalizeText(col(v[i],m,'يجب تغيير كلمة المرور'))==='نعم'};
    return {success:true,message:'تم تسجيل الدخول بنجاح.',token:createSession(user),user:user};
  }
  return {success:false,message:'اسم المستخدم أو كلمة المرور غير صحيحة.'};
}
function getParentDashboard(ctx,studentId,fromDate,toDate){
  if(ctx.role!=='parent')throw new Error('هذه الصفحة مخصصة لولي الأمر.');
  const allowed=getParentStudentIds(ctx.parentId);const ids=getStudents(ctx).students.map(function(s){return String(s.id)});
  if(studentId && !allowed[String(studentId)])throw new Error('لا تملك صلاحية الوصول إلى هذا الطالب.');
  const selected=studentId?String(studentId):(ids[0]||'');
  if(!selected)return {success:true,students:[],selectedStudentId:'',profiles:[]};
  const students=getStudents(ctx).students;
  const profiles=students.map(function(s){return getStudentProfileForContext(ctx,s.id,fromDate,toDate)}).filter(function(x){return x&&x.success});
  return {success:true,selectedStudentId:selected,students:students,profiles:profiles};
}
function getParentAccounts(){
  setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_PARENT_ACCOUNTS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh),a=[];
  for(let i=1;i<v.length;i++){const username=normalizeText(col(v[i],m,'اسم المستخدم'));if(!username)continue;a.push({id:String(col(v[i],m,'معرف حساب الولي')||''),username:username,parentName:normalizeText(col(v[i],m,'اسم الولي')),phone:normalizeText(col(v[i],m,'رقم الهاتف')),studentIds:String(col(v[i],m,'معرفات الطلاب')||''),status:normalizeText(col(v[i],m,'الحالة'))||'نشط',mustChangePassword:normalizeText(col(v[i],m,'يجب تغيير كلمة المرور'))==='نعم'});}return {success:true,accounts:a};
}
function saveParentAccount(p){
  invalidateDataCache();setupSheets();const username=normalizeText(p.username),password=String(p.password||''),parentName=normalizeText(p.parentName),phone=normalizeText(p.phone),studentIds=String(p.studentIds||'').split(/[,،\s]+/).map(function(x){return normalizeText(x)}).filter(Boolean);
  if(!username||password.length<8||!parentName)return {success:false,message:'اسم المستخدم واسم الولي وكلمة المرور (8 أحرف على الأقل) مطلوبة.'};
  const sh=getSpreadsheet().getSheetByName(SHEET_PARENT_ACCOUNTS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh);
  for(let i=1;i<v.length;i++)if(normalizeKey(col(v[i],m,'اسم المستخدم'))===normalizeKey(username))return {success:false,message:'اسم المستخدم مستخدم مسبقاً.'};
  const valid={};rawStudents().forEach(function(s){valid[String(s.id)]=true});for(let i=0;i<studentIds.length;i++)if(!valid[studentIds[i]])return {success:false,message:'معرف الطالب غير موجود: '+studentIds[i]};
  sh.appendRow([generateId('PAR'),username,hashPassword(password),parentName,phone,studentIds.join(','),'نشط','نعم',new Date()]);
  writeAudit({username:'admin',role:'admin'},'إنشاء حساب ولي أمر','الحساب '+username+'، الطلاب '+studentIds.join(', '));
  return {success:true,message:'تم إنشاء حساب ولي الأمر.'};
}
function setParentStatus(p){
  invalidateDataCache();setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_PARENT_ACCOUNTS),row=findRowById(sh,p.parentId,'معرف حساب الولي');if(row<0)return {success:false,message:'حساب ولي الأمر غير موجود.'};const status=normalizeText(p.status);if(['نشط','غير نشط'].indexOf(status)<0)return {success:false,message:'الحالة غير صحيحة.'};const m=getHeaderMap(sh);sh.getRange(row,m['الحالة']+1).setValue(status);writeAudit({username:'admin',role:'admin'},'تغيير حالة ولي أمر',String(sh.getRange(row,m['اسم المستخدم']+1).getValue())+' → '+status);return {success:true,message:'تم تحديث حالة حساب ولي الأمر.'};
}
function getStudentGoalsForContext(ctx,id){
  const s=assertStudent(ctx,id);setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_GOALS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh),a=[];
  for(let i=1;i<v.length;i++)if(String(col(v[i],m,'معرف الطالب'))===String(s.id))a.push({id:String(col(v[i],m,'معرف الهدف')||''),studentId:s.id,studentName:s.name,type:normalizeText(col(v[i],m,'نوع الهدف')),description:normalizeText(col(v[i],m,'الوصف')),target:Number(col(v[i],m,'القيمة المستهدفة')||0),current:Number(col(v[i],m,'القيمة الحالية')||0),unit:normalizeText(col(v[i],m,'الوحدة')),startDate:formatDateValue(col(v[i],m,'تاريخ البداية')),targetDate:formatDateValue(col(v[i],m,'التاريخ المستهدف')),status:normalizeText(col(v[i],m,'الحالة'))||'نشط'});
  a.reverse();return {success:true,student:s,goals:a};
}
function saveStudentGoalForContext(ctx,p){
  requireTeacherOrAdmin(ctx);invalidateDataCache();const s=assertStudent(ctx,p.studentId),description=normalizeText(p.description),target=Number(p.target||0),current=Number(p.current||0);if(!description||target<=0)return {success:false,message:'وصف الهدف والقيمة المستهدفة مطلوبان.'};setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_GOALS),m=getHeaderMap(sh);const id=normalizeText(p.goalId);if(id){const row=findRowById(sh,id,'معرف الهدف');if(row<0)return {success:false,message:'الهدف غير موجود.'};sh.getRange(row,m['نوع الهدف']+1,1,9).setValues([[normalizeText(p.type)||'حفظ',description,target,current,normalizeText(p.unit)||'صفحة',normalizeText(p.startDate)||getToday(),normalizeText(p.targetDate),normalizeText(p.status)||'نشط',sh.getRange(row,m['تاريخ الإنشاء']+1).getValue(),]]);}
  else sh.appendRow([generateId('GOAL'),s.id,s.name,normalizeText(p.type)||'حفظ',description,target,current,normalizeText(p.unit)||'صفحة',normalizeText(p.startDate)||getToday(),normalizeText(p.targetDate),normalizeText(p.status)||'نشط',new Date()]);
  writeAudit(ctx,id?'تعديل هدف طالب':'إضافة هدف طالب','الطالب '+s.name+'، الهدف '+description);return {success:true,message:'تم حفظ هدف الطالب.'};
}
function getSmartAlerts(ctx,fromDate,toDate){
  requireTeacherOrAdmin(ctx);
  const start=normalizeText(fromDate)||Utilities.formatDate(new Date(new Date().getTime()-30*86400000),Session.getScriptTimeZone(),'yyyy-MM-dd'),end=normalizeText(toDate)||getToday();
  const students=getStudents(ctx).students, ids={}; students.forEach(function(s){ids[String(s.id)]=s;});
  const att=getRows(SHEET_ATTENDANCE).values.slice(1),mem=getRows(SHEET_MEMORIZATION).values.slice(1),beh=getRows(SHEET_BEHAVIOR).values.slice(1);
  const stats={}; students.forEach(function(s){stats[s.id]={present:0,absent:0,late:0,totalAtt:0,mem:0,ratings:[],behavior:[]};});
  att.forEach(function(r){const id=String(r[1]||''),x=stats[id],d=formatDateValue(r[4]);if(!x||d<start||d>end)return;x.totalAtt++;const st=String(r[5]||'');if(st==='حاضر')x.present++;else if(st==='متأخر')x.late++;else if(st.indexOf('غائب')===0)x.absent++;});
  mem.forEach(function(r){const id=String(r[1]||''),x=stats[id],d=formatDateValue(r[7]);if(!x||d<start||d>end)return;x.mem++;if(Number(r[5]))x.ratings.push(Number(r[5]));});
  beh.forEach(function(r){const id=String(r[1]||''),x=stats[id],d=formatDateValue(r[3]);if(!x||d<start||d>end)return;[4,5,6,7,8,9].forEach(function(i){if(Number(r[i]))x.behavior.push(Number(r[i]));});});
  const alerts=[];students.forEach(function(s){const x=stats[s.id],attendanceRate=x.totalAtt?Math.round(x.present/x.totalAtt*100):0,rating=avg(x.ratings),behaviorAverage=avg(x.behavior);if(attendanceRate<70&&x.totalAtt>=3)alerts.push({level:'high',icon:'📅',type:'حضور',studentId:s.id,studentName:s.name,message:'نسبة الحضور '+attendanceRate+'% خلال الفترة.'});if(rating>0&&rating<3)alerts.push({level:'high',icon:'📖',type:'حفظ',studentId:s.id,studentName:s.name,message:'متوسط الحفظ '+rating+'/5 ويحتاج متابعة.'});if(behaviorAverage>0&&behaviorAverage<3)alerts.push({level:'medium',icon:'⭐',type:'سلوك',studentId:s.id,studentName:s.name,message:'متوسط السلوك '+behaviorAverage+'/5 ويحتاج متابعة.'});if(x.mem===0)alerts.push({level:'medium',icon:'⚡',type:'تسميع',studentId:s.id,studentName:s.name,message:'لا توجد جلسة تسميع خلال الفترة المحددة.'});const plan=normalizeText(s.plan);if(plan&&/^\d+$/.test(plan)){const q=getQuran().quran||[],total=q.filter(function(z){return sameNumber(z.part,plan);}).length;if(total&&x.mem&&rating>=4&&Math.round(Math.min(100,(x.mem/total)*100))>=80)alerts.push({level:'low',icon:'🎯',type:'خطة',studentId:s.id,studentName:s.name,message:'نشاط حفظ مرتفع والطالب قريب من إكمال الخطة.'});}});return {success:true,period:{from:start,to:end},alerts:alerts};
}
/* ========================= الإدارة والحسابات ========================= */
function updateTeacher(p){
  invalidateDataCache();setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_TEACHERS),row=findRowById(sh,p.teacherId,'الاسم');if(row<0)return {success:false,message:'المعلم غير موجود.'};const name=normalizeText(p.name);if(!name)return {success:false,message:'اسم المعلم مطلوب.'};const v=sh.getDataRange().getValues();for(let i=1;i<v.length;i++)if(i+1!==row&&normalizeKey(v[i][0])===normalizeKey(name))return {success:false,message:'اسم المعلم مستخدم مسبقاً.'};sh.getRange(row,1,1,5).setValues([[name,normalizeText(p.birth),normalizeText(p.phone),normalizeText(p.education),normalizeText(p.notes)]]);writeAudit({username:'admin',role:'admin'},'تعديل معلم','تعديل المعلم '+name);return {success:true,message:'تم تحديث بيانات المعلم.'};}
function updateCircle(p){
  invalidateDataCache();setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_CIRCLES),row=findRowById(sh,p.circleId,'معرف الحلقة');if(row<0)return {success:false,message:'الحلقة غير موجودة.'};const name=normalizeText(p.name),teacherId=normalizeText(p.teacherId),status=normalizeText(p.status)||'نشطة';if(!name||!teacherId)return {success:false,message:'اسم الحلقة والمعلم مطلوبان.'};const teacher=getTeachers({role:'admin'}).teachers.find(t=>String(t.id)===String(teacherId));if(!teacher)return {success:false,message:'المعلم غير موجود.'};const v=sh.getDataRange().getValues(),m=getHeaderMap(sh);for(let i=1;i<v.length;i++)if(i+1!==row&&normalizeKey(col(v[i],m,'اسم الحلقة'))===normalizeKey(name))return {success:false,message:'اسم الحلقة مستخدم مسبقاً.'};sh.getRange(row,m['اسم الحلقة']+1,1,5).setValues([[name,teacher.id,teacher.name,sh.getRange(row,m['تاريخ الإنشاء']+1).getValue(),status]]);writeAudit({username:'admin',role:'admin'},'تعديل حلقة','تعديل الحلقة '+name);return {success:true,message:'تم تحديث الحلقة.'};}
function changeOwnPassword(ctx,p){
  invalidateDataCache();
  const old=String(p.oldPassword||''),next=String(p.newPassword||''),confirm=String(p.confirmPassword||'');
  if(next.length<8)return {success:false,message:'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.'};
  if(next!==confirm)return {success:false,message:'تأكيد كلمة المرور غير مطابق.'};
  setupSheets();
  const sheetName=ctx.role==='parent'?SHEET_PARENT_ACCOUNTS:SHEET_USERS;
  const idHeader=ctx.role==='parent'?'معرف حساب الولي':'معرف المستخدم';
  const sh=getSpreadsheet().getSheetByName(sheetName),m=getHeaderMap(sh),row=findRowById(sh,ctx.id,idHeader);
  if(row<0)return {success:false,message:'الحساب غير موجود.'};
  const current=normalizeText(sh.getRange(row,m['كلمة المرور']+1).getValue());
  if(current!==hashPassword(old))return {success:false,message:'كلمة المرور الحالية غير صحيحة.'};
  sh.getRange(row,m['كلمة المرور']+1).setValue(hashPassword(next));
  if(m['يجب تغيير كلمة المرور']!==undefined)sh.getRange(row,m['يجب تغيير كلمة المرور']+1).setValue('لا');
  writeAudit(ctx,'تغيير كلمة المرور','تم تغيير كلمة المرور للحساب '+ctx.username);
  return {success:true,message:'تم تغيير كلمة المرور بنجاح.'};
}
function setUserStatus(p){
  invalidateDataCache();setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_USERS),row=findRowById(sh,p.userId,'معرف المستخدم');if(row<0)return {success:false,message:'المستخدم غير موجود.'};const status=normalizeText(p.status);if(['نشط','غير نشط'].indexOf(status)<0)return {success:false,message:'حالة الحساب غير صحيحة.'};const m=getHeaderMap(sh),username=String(sh.getRange(row,m['اسم المستخدم']+1).getValue());if(normalizeKey(username)==='admin'&&status==='غير نشط')return {success:false,message:'لا يمكن تعطيل حساب الإدارة الرئيسي.'};sh.getRange(row,m['الحالة']+1).setValue(status);writeAudit({username:'admin',role:'admin'},'تغيير حالة مستخدم',username+' → '+status);return {success:true,message:'تم تحديث حالة الحساب.'};}
function getAuditLog(p){setupSheets();const v=getSpreadsheet().getSheetByName(SHEET_AUDIT).getDataRange().getValues();return {success:true,logs:v.slice(1).reverse().slice(0,Math.min(Number(p.limit||100),500)).map(r=>({id:String(r[0]||''),username:String(r[1]||''),role:String(r[2]||''),action:String(r[3]||''),details:String(r[4]||''),date:formatDateValue(r[5])}))};}
function createBackup(){setupSheets();const ss=getSpreadsheet(),name='نسخة احتياطية - '+Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd HH-mm-ss'),copy=ss.copy(name);return {success:true,message:'تم إنشاء النسخة الاحتياطية بنجاح.',name:copy.getName(),url:copy.getUrl()};}
function getCenterSettings(ctx){const props=PropertiesService.getScriptProperties();return {success:true,settings:{centerName:props.getProperty('CENTER_NAME')||'مركز تحفيظ القرآن',phone:props.getProperty('CENTER_PHONE')||'',address:props.getProperty('CENTER_ADDRESS')||'',logoUrl:props.getProperty('CENTER_LOGO')||''}};}
function getPublicCenterSettings(){const props=PropertiesService.getScriptProperties();return {success:true,settings:{centerName:props.getProperty('CENTER_NAME')||'مركز تحفيظ القرآن',logoUrl:props.getProperty('CENTER_LOGO')||''}};}
function uploadCenterLogo(p){const data=String(p.data||'');const mime=String(p.mimeType||'image/png');const filename=String(p.filename||'شعار المركز.png').replace(/[^\w\u0600-\u06FF ._-]/g,'_');if(!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(data))return {success:false,message:'صيغة الشعار غير مدعومة.'};if(data.length>700000)return {success:false,message:'حجم الشعار كبير جدًا. اختر صورة أصغر من نحو 500KB.'};const base64=data.split(',')[1];const bytes=Utilities.base64Decode(base64);const blob=Utilities.newBlob(bytes,mime,filename);const file=DriveApp.createFile(blob);try{file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);}catch(e){}const url='https://drive.google.com/uc?export=view&id='+file.getId();PropertiesService.getScriptProperties().setProperty('CENTER_LOGO',url);invalidateDataCache();return {success:true,message:'تم رفع الشعار وحفظه.',logoUrl:url};}
function saveCenterSettings(p){
  invalidateDataCache();const props=PropertiesService.getScriptProperties();props.setProperties({CENTER_NAME:normalizeText(p.centerName)||'مركز تحفيظ القرآن',CENTER_PHONE:normalizeText(p.phone),CENTER_ADDRESS:normalizeText(p.address),CENTER_LOGO:normalizeText(p.logoUrl)});return {success:true,message:'تم حفظ إعدادات المركز.'};}

/* ========================= المستخدمون ========================= */
function getUsers(){setupSheets();const sh=getSpreadsheet().getSheetByName(SHEET_USERS),v=sh.getDataRange().getValues(),m=getHeaderMap(sh),a=[];for(let i=1;i<v.length;i++){const u=normalizeText(col(v[i],m,'اسم المستخدم'));if(!u)continue;a.push({id:String(col(v[i],m,'معرف المستخدم')||''),username:u,role:normalizeText(col(v[i],m,'الصلاحية')),teacherId:String(col(v[i],m,'معرف المعلم')||''),teacherName:String(col(v[i],m,'اسم المعلم')||''),status:normalizeText(col(v[i],m,'الحالة'))||'نشط',mustChangePassword:normalizeText(col(v[i],m,'يجب تغيير كلمة المرور'))==='نعم'});}return {success:true,users:a};}
function saveUser(p){
  invalidateDataCache();
  setupSheets();const username=normalizeText(p.username),password=String(p.password||''),role=normalizeText(p.role)||'teacher',teacherId=normalizeText(p.teacherId),teacherName=normalizeText(p.teacherName);if(!username||password.length<8)return {success:false,message:'اسم المستخدم مطلوب وكلمة المرور يجب أن تكون 8 أحرف على الأقل.'};if(['admin','teacher'].indexOf(role)<0)return {success:false,message:'الصلاحية غير صحيحة.'};const users=getUsers().users;if(users.some(function(u){return normalizeKey(u.username)===normalizeKey(username)}))return {success:false,message:'اسم المستخدم مستخدم مسبقاً.'};if(role==='teacher'&&!teacherId)return {success:false,message:'يجب ربط حساب المعلم بمعلم.'};getSpreadsheet().getSheetByName(SHEET_USERS).appendRow([generateId('USR'),username,hashPassword(password),role,teacherId,teacherName||username,'نشط',new Date(),'نعم']);return {success:true,message:'تم إنشاء الحساب بنجاح.'};}


function getSessionRoster(ctx,date){
  const target=normalizeText(date)||getToday();
  const students=getStudents(ctx).students;
  const att=getAllAttendance(ctx).filter(function(x){return x.date===target;});
  const mem=getRows(SHEET_MEMORIZATION).values;
  const latest={};
  for(let i=1;i<mem.length;i++){
    const r=mem[i],id=String(r[1]||'');
    if(!id)continue;
    const d=formatDateValue(r[7]);
    if(d>target)continue;
    if(!latest[id] || d>=latest[id].date){latest[id]={date:d,page:String(r[4]||''),part:String(r[3]||''),rating:String(r[5]||'')};}
  }
  const attendance={};att.forEach(function(x){attendance[x.studentId]=x.status;});
  return {success:true,date:target,students:students.map(function(st){return {
    id:st.id,name:st.name,circleName:st.circleName,plan:st.plan,status:st.status,
    attendance:attendance[st.id]||'لم يسجل',last:latest[st.id]||null
  };})};
}

/* ========================= لوحة التحكم والتقارير ========================= */
function getDashboard(ctx){requireTeacherOrAdmin(ctx);const students=getStudents(ctx).students,circles=getCircles(ctx).circles,teachers=getTeachers(ctx).teachers,att=getAllAttendance(ctx);const today=att.filter(function(x){return x.date===getToday()&&x.status==='حاضر'}).length;return {success:true,data:{studentCount:students.length,circleCount:circles.length,teacherCount:ctx.role==='admin'?teachers.length:1,todayAttendance:today}};}
function getAllAttendance(ctx){const rows=getRows(SHEET_ATTENDANCE).values,a=[];const allowed={};if(ctx&&ctx.role==='teacher')rawStudents().forEach(function(s){if(String(s.teacherId)===String(ctx.teacherId))allowed[String(s.id)]=true;});for(let i=1;i<rows.length;i++){const id=String(rows[i][1]||'');if(ctx.role==='teacher'&&!allowed[id])continue;a.push({date:formatDateValue(rows[i][4]),studentName:String(rows[i][2]||''),status:String(rows[i][5]||''),studentId:id});}return a;}
function getDashboardRecords(ctx){requireTeacherOrAdmin(ctx);const students=getStudents(ctx).students,ids={};students.forEach(function(s){ids[s.id]=true});const a=getRows(SHEET_ATTENDANCE).values,m=getRows(SHEET_MEMORIZATION).values,b=getRows(SHEET_BEHAVIOR).values;const filter=function(v){return v.filter(function(r,i){return i>0&&ids[String(r[1]||'')]})};return {success:true,attendance:filter(a).slice(-100).reverse().map(function(r){return {date:formatDateValue(r[4]),studentName:String(r[2]||''),status:String(r[5]||'')}}),memorization:filter(m).slice(-100).reverse().map(function(r){return {date:formatDateValue(r[7]),studentName:String(r[2]||''),part:String(r[3]||''),page:String(r[4]||''),rating:String(r[5]||'')}}),behavior:filter(b).slice(-100).reverse().map(function(r){return {date:formatDateValue(r[3]),studentName:String(r[2]||''),discipline:String(r[4]||''),teacherRespect:String(r[5]||''),peersRespect:String(r[6]||''),prayer:String(r[7]||''),cleanliness:String(r[8]||''),homework:String(r[9]||'')}})};}
