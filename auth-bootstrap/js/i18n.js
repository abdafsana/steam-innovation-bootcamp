(function(){
const D={az:{
 'w.title':'Bootcamp-a xoş gəldiniz','w.sub':'Qeydiyyata keçməzdən əvvəl 3 bölmənin hamısını oxuyun.',
 's1.t':'Komandanız və profiliniz','s1.d':'Komanda və fərdi qeydiyyat necə aparılır, öz səhifənizdə nələri görürsünüz.',
 's2.t':'Proqram və meyarlar','s2.d':'4 günlük proqram və yekun məhsulların necə qiymətləndirildiyi.',
 's3.t':'Qaydalar','s3.d':'Kimlər iştirak edə bilər, komandanın sayı və əsas iştirak qaydaları.',
 'open':'Aç','read':'Oxundu','agree':'Bütün bölmələri oxudum və iştirak qaydaları ilə razıyam.','cont':'Razıyam, davam et','hint':'Davam etmək üçün 3 bölməni oxuyun.',
 'back':'Geri','markread':'Bağla və oxunmuş kimi qeyd et','closenote':'Bölməni oxunmuş kimi qeyd etmək üçün aşağıdakı düyməyə klikləyin.',
 's1.sub':'Qeydiyyat necə aparılır və qeydiyyatdan sonra nələri görəcəksiniz.','s2.sub':'Proqram və yekun məhsulların qiymətləndirilməsi.','s3.sub':'Kimlər iştirak edə bilər və hər şey necə işləyir.',
 's1.i':['Komanda lideri komanda adını və üzvlərin məlumatını doldurur. Fərdi iştirakçı yalnız öz məlumatını doldurur.','Komandada ən azı 3 üzv olmalıdır. 4-cü və 5-ci üzv istəyə bağlıdır.','Qeydiyyatdan sonra öz səhifənizdə tədbir haqqında məlumatı və komandanın tərkibini görürsünüz.','Komanda məlumatlarını yalnız komanda lideri dəyişə bilər.'],
 's2.i':['Bootcamp 4 gün davam edir və hər gün üçün ayrıca proqram olacaq.','Komandalar yekun məhsullarını təqdim edir.','Məhsullar əvvəlcədən elan olunan meyarlar üzrə qiymətləndirilir.','Ətraflı proqram və meyarlar qeydiyyatdan sonra səhifənizdə yerləşdiriləcək.'],
 's3.i':['Bootcamp 4 gün davam edir. Bütün günlərdə iştirak məcburidir.','20 komanda iştirak edir. Hər komandada 5 üzv olur.','Bir nəfər yalnız bir komandanın üzvü ola bilər. Təkrar qeydiyyatlar ləğv edilir.','Komandada 5 üzvün hamısını komanda lideri qeydiyyatdan keçirir.','Komanda məlumatlarını yalnız komanda lideri dəyişə bilər.','Fərdi iştirakçıları komandalara təşkilatçılar yerləşdirir.','Bütün xanalar mütləq doldurulmalıdır. Fərdi iştirakçılar üçün “Komandanın adı” istisnadır.','Yanlış məlumat qeydiyyatın ləğvinə səbəb ola bilər. Məlumatlar yalnız bootcamp-ın təşkili üçün istifadə olunur.'],
 'c.title':'Necə qoşulursunuz?','c.sub':'Birini seçin. Qeydiyyatdan sonra dəyişmək olmur.',
 'c.team.t':'Komanda qeydiyyatı','c.team.d':'Komanda lideriyəm, 5 üzvün hamısının məlumatını mən dolduracağam.',
 'c.solo.t':'Fərdi qeydiyyat','c.solo.d':'Hələ komandam yoxdur. Təşkilatçılar məni komandaya yerləşdirəcək.',
 'c.tip':'Artıq komandanız var? Komanda lideri bütün üzvləri qeydiyyatdan keçirəcək.',
 't.title':'Komanda qeydiyyatı','t.sub':'Siz komanda liderisiniz. Ən azı 3 üzvün məlumatını doldurun, 4-cü və 5-ci üzv istəyə bağlıdır.','t.info':'Qeydiyyatdan sonra yalnız komanda lideri dəyişiklik edə bilər.',
 't.team':'Komanda','t.name':'Komandanın adı',
 'i.title':'Fərdi qeydiyyat','i.sub':'Öz məlumatlarınızı doldurun. Təşkilatçılar sizi komandaya yerləşdirəcək.','i.info':'Məlumatlarınız',
 'f.name':'Soyad, ad, ata adı','f.name.ph':'məs. Məmmədova Aysel Rauf qızı','f.gender':'Cins','f.F':'Qadın','f.M':'Kişi','f.dob':'Doğum tarixi','f.dob.ph':'GG.AA.İİİİ',
 'f.cit':'Vətəndaşlıq','f.cit.ph':'Ölkəni seçin','f.fin':'FİN kod','f.fin.ph':'məs. 5ABC12D','f.email':'E-poçt','f.email.ph':'example@gmail.com',
 'f.school':'Məktəb','f.school2':'Məktəbin adı','f.school.ph':'Məktəbi seçin','f.grade':'Sinif','f.id':'Şəxsiyyət vəsiqəsi (ön üz)','f.id.ph':'Şəkli yükləyin və ya bura sürükləyin','f.id.sub':'JPG və ya PNG · maks. 5 MB','f.id.done':'yükləndi',
 'search.ph':'Məktəbin adı','search.none':'Heç nə tapılmadı','search.foot':'Məktəbinizi tapmadınız? bootcamp@edu.az',
 'm.nth':'{n}-cü üzv','m.nth5':'{n}-ci üzv','m.nth6':'{n}-cı üzv','m.empty':'Hələ doldurulmayıb','m.opt':'Boş saxlaya bilərsiniz','m.req':'MƏCBURİ','m.optb':'İSTƏYƏ BAĞLI','m.miss':'DOLDURULMAYIB','m.lead':'KOMANDA LİDERİ',
 'm.add':'{n}-cı üzvü əlavə et','m.add.o':'· istəyə bağlı',
 'btn.finish':'Qeydiyyatı tamamla','btn.sending':'Göndərilir…','feedback':'Rəy bildir',
 'e.req':'Bu xana mütləqdir','e.name':'Soyad, ad və ata adını tam yazın','e.dob':'Tarix düzgün deyil (GG.AA.İİİİ)','e.fin':'FİN kod 7 simvoldan ibarət olmalıdır','e.email':'E-poçt ünvanı düzgün deyil',
 'e.age':'Yaş {min} ilə {max} arasında olmalıdır','e.dupfin':'Bu FİN kod artıq qeydiyyatdan keçib','e.dupmail':'Bu e-poçt təkrarlanıb','e.type':'Yalnız JPG və ya PNG yükləyin','e.size':'Fayl 5 MB-dan böyük ola bilməz',
 'e.toast':'Bütün xanalar doldurulmalıdır.','e.net':'Serverə qoşulmaq alınmadı. Bir az sonra yenidən cəhd edin.','e.rate':'Çox sayda cəhd edildi. 10 dəqiqə sonra yenidən yoxlayın.','e.min3':'Ən azı 3 üzvün məlumatı doldurulmalıdır.',
 'fb.t':'Rəy bildir','fb.ph':'Fikrinizi yazın…','fb.send':'Göndər','fb.close':'Bağla','fb.thx':'Təşəkkür edirik!',
 'r.dup.tag':'Təkrar qeydiyyat','r.dup.t':'Siz artıq qeydiyyatdan keçmisiniz','r.dup.d':'Bir şagird yalnız bir dəfə qeydiyyatdan keçə bilər. Təsdiq məktubunu e-poçtunuzda yoxlayın.','r.home':'Ana səhifə','r.write':'Bizə yazın',
 'r.pay.tag':'Ödəniş','r.pay.t':'Ödəniş alınmadı','r.pay.d':'Bank ödənişi təsdiqləmədi. Kartın balansını və məlumatlarını yoxlayıb yenidən cəhd edin. Ödəniş tamamlanana qədər yeriniz təsdiqlənmir.','r.pay.retry':'Yenidən cəhd edin','r.pay.form':'Formaya qayıdın',
 'r.full.tag':'Qeydiyyat bağlıdır','r.full.t':'Bütün yerlər dolub','r.full.d':'100 iştirakçı yerinin hamısı tutulub. Boş yer açılıb-açılmadığını bizdən soruşa bilərsiniz.',
 'r.tok.tag':'Qeydiyyat tamamlandı','r.team.t':'Təbriklər! Komandanız qeydiyyatdan keçdi','r.team.d':'{team} komandasının {n} üzvünə şəxsi profil linki e-poçtla göndərildi. Ödəniş təsdiqlənib, yeriniz rezerv olunub.','r.team.go':'Komanda səhifəsinə keçin',
 'r.solo.t':'Təbriklər! Qeydiyyatınız tamamlandı','r.solo.d':'Ödəniş təsdiqlənib. Təşkilatçılar sizi komandaya yerləşdirəcək və komandanız haqqında e-poçtla məlumat göndərəcək.','r.solo.rules':'Qaydaları oxuyun','r.demo.mail':'Göndərilən məktuba bax (demo)',
},en:{
 'w.title':'Welcome to the Bootcamp','w.sub':'Read all 3 sections before you register.',
 's1.t':'Your team and profile','s1.d':'How team and individual registration works and what you will see on your page.',
 's2.t':'Program and criteria','s2.d':'The 4-day program and how the final products are evaluated.',
 's3.t':'Rules','s3.d':'Who can take part, team size and the main participation rules.',
 'open':'Open','read':'Read','agree':'I have read all sections and agree to the participation rules.','cont':'I agree, continue','hint':'Read all 3 sections to continue.',
 'back':'Back','markread':'Close and mark as read','closenote':'Use the button below to mark this section as read.',
 's1.sub':'How registration works and what you will see afterwards.','s2.sub':'The program and how final products are evaluated.','s3.sub':'Who can take part and how everything works.',
 's1.i':['The team leader fills in the team name and the details of the members. An individual participant fills in only their own details.','A team needs at least 3 members. The 4th and 5th members are optional.','After registration you see the event information and your team’s members on your own page.','Only the team leader can change team details.'],
 's2.i':['The Bootcamp lasts 4 days and each day has its own program.','Teams present their final products.','Products are evaluated against criteria announced in advance.','The detailed program and criteria will be posted on your page after registration.'],
 's3.i':['The Bootcamp lasts 4 days. Attendance on all days is mandatory.','20 teams take part. Each team has 5 members.','A person can be a member of only one team. Duplicate registrations are cancelled.','The team leader registers all 5 team members.','Only the team leader can change team details.','Individual participants are placed into teams by the organizers.','All fields are mandatory. “Team name” is the exception for individual participants.','False information may lead to cancellation of the registration. Data is used only to organize the bootcamp.'],
 'c.title':'How are you joining?','c.sub':'Pick one. It cannot be changed after registration.',
 'c.team.t':'Team registration','c.team.d':'I am the team leader and I will fill in the details of all 5 members.',
 'c.solo.t':'Individual registration','c.solo.d':'I don’t have a team yet. The organizers will place me in a team.',
 'c.tip':'Already have a team? The team leader will register all members.',
 't.title':'Team registration','t.sub':'You are the team leader. Fill in the details of at least 3 members; the 4th and 5th are optional.','t.info':'After registration only the team leader can make changes.',
 't.team':'Team','t.name':'Team name',
 'i.title':'Individual registration','i.sub':'Fill in your details. The organizers will place you in a team.','i.info':'Your details',
 'f.name':'Surname, first name, patronymic','f.name.ph':'e.g. Mammadova Aysel Rauf','f.gender':'Gender','f.F':'Female','f.M':'Male','f.dob':'Date of birth','f.dob.ph':'DD.MM.YYYY',
 'f.cit':'Citizenship','f.cit.ph':'Select country','f.fin':'FIN code','f.fin.ph':'e.g. 5ABC12D','f.email':'E-mail','f.email.ph':'example@gmail.com',
 'f.school':'School','f.school2':'School name','f.school.ph':'Select school','f.grade':'Grade','f.id':'ID card (front)','f.id.ph':'Upload a photo or drag it here','f.id.sub':'JPG or PNG · max. 5 MB','f.id.done':'uploaded',
 'search.ph':'School name','search.none':'Nothing found','search.foot':'Can’t find your school? bootcamp@edu.az',
 'm.nth':'Member {n}','m.nth5':'Member {n}','m.nth6':'Member {n}','m.empty':'Not filled in yet','m.opt':'You can leave it empty','m.req':'REQUIRED','m.optb':'OPTIONAL','m.miss':'NOT FILLED IN','m.lead':'TEAM LEADER',
 'm.add':'Add member {n}','m.add.o':'· optional',
 'btn.finish':'Complete registration','btn.sending':'Sending…','feedback':'Send feedback',
 'e.req':'This field is required','e.name':'Enter surname, first name and patronymic','e.dob':'Invalid date (DD.MM.YYYY)','e.fin':'FIN code must be 7 characters','e.email':'Invalid e-mail address',
 'e.age':'Age must be between {min} and {max}','e.dupfin':'This FIN code is already registered','e.dupmail':'This e-mail is duplicated','e.type':'Upload a JPG or PNG only','e.size':'File must not exceed 5 MB',
 'e.toast':'All fields must be filled in.','e.net':'Could not reach the server. Please try again shortly.','e.rate':'Too many attempts. Please try again in 10 minutes.','e.min3':'At least 3 members must be filled in.',
 'fb.t':'Send feedback','fb.ph':'Write your thoughts…','fb.send':'Send','fb.close':'Close','fb.thx':'Thank you!',
 'r.dup.tag':'Duplicate registration','r.dup.t':'You have already registered','r.dup.d':'A student can register only once. Check your e-mail for the confirmation letter.','r.home':'Home','r.write':'Write to us',
 'r.pay.tag':'Payment','r.pay.t':'Payment failed','r.pay.d':'The bank did not confirm the payment. Check your card balance and details and try again. Your place is not confirmed until the payment is completed.','r.pay.retry':'Try again','r.pay.form':'Back to the form',
 'r.full.tag':'Registration closed','r.full.t':'All places are taken','r.full.d':'All 100 participant places are taken. You can ask us whether a place has opened up.',
 'r.tok.tag':'Registration complete','r.team.t':'Congratulations! Your team is registered','r.team.d':'Personal profile links were e-mailed to the {n} members of team {team}. Payment is confirmed and your place is reserved.','r.team.go':'Go to the team page',
 'r.solo.t':'Congratulations! Registration complete','r.solo.d':'Payment is confirmed. The organizers will place you in a team and e-mail you about your team.','r.solo.rules':'Read the rules','r.demo.mail':'See the email we sent (demo)',
}};
const KEY='lang'; // same key as the main site (js/i18n.js)
function get(){try{return localStorage.getItem(KEY)==='en'?'en':'az'}catch(e){return 'az'}}
let lang=get();
function t(k,vars){let v=(D[lang]&&D[lang][k]);if(v===undefined)v=D.az[k];if(v===undefined)return k;if(typeof v==='string'&&vars)for(const x in vars)v=v.replace('{'+x+'}',vars[x]);return v}
function apply(root){
  (root||document).querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  (root||document).querySelectorAll('[data-i18n-ph]').forEach(e=>e.setAttribute('placeholder',t(e.dataset.i18nPh)));
  document.documentElement.lang=lang;
  document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
}
function set(l){lang=l;try{localStorage.setItem(KEY,l)}catch(e){}apply();document.dispatchEvent(new CustomEvent('langchange',{detail:l}))}
window.I18n={t,apply,set,get:()=>lang};window.t=t;
document.addEventListener('DOMContentLoaded',()=>{apply();document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>set(b.dataset.lang)))});
})();
