/* ---------- AZ / EN language switch ----------
   The pages are written in Azerbaijani. When EN is chosen, every text (and placeholder, alt, aria-label, title)
   that has an entry below is swapped to English; AZ puts the original text back.
   The choice is remembered, so it stays when moving between pages.
   To translate new text: add  "Azerbaijani text": "English text"  to EN below (exactly as it appears on the page). */
(() => {
  const EN = {
    // navbar, footer, shared
    "Haqqımızda": "About", "Qaydalar": "Rules", "Agenda": "Agenda", "Media": "Media", "FAQ": "FAQ", "Əlaqə": "Contact",
    "Qeydiyyat": "Register", "QEYDİYYAT": "REGISTRATION", "Əsas menyu": "Main menu", "Alt menyu": "Footer menu", "Menyu": "Menu", "Yol": "Breadcrumb",
    "Ana səhifə": "Home", "Proqram": "Programme", "Sosial media": "Social media", "Bakı, Azərbaycan": "Baku, Azerbaijan",
    "Copyright © 2027, STEAM Innovation Bootcamp. Bütün hüquqlar qorunur.": "Copyright © 2027, STEAM Innovation Bootcamp. All rights reserved.",
    "Bakı · Dəqiq tarix və məkan tezliklə elan olunacaq": "Baku · Exact date and venue will be announced soon",

    // hero + cube
    "Qeydiyyatdan keç": "Register now", "Ətraflı öyrən": "Learn more",
    "ÖYRƏN": "LEARN", "YARIŞ": "COMPETE", "DÜŞÜN": "THINK", "PAYLAŞ": "SHARE", "YARAT": "CREATE", "PARLA": "SHINE",
    "Öyrən, Düşün, Yarat, Paylaş, Yarış, Parla": "Learn, Think, Create, Share, Compete, Shine",
    "Qeydiyyatın bağlanmasına": "Registration closes in", "Gün": "Days", "Saat": "Hours", "Dəqiqə": "Minutes", "Saniyə": "Seconds",
    "şagird": "students", "komanda": "teams",
    "şagird yeri qalıb": "student places left", "komanda yeri qalıb": "team places left",
    "Qeydiyyat bağlıdır": "Registration closed",

    // about
    "Bootcamp haqqında": "About the Bootcamp", "Fikrini layihəyə çevir": "Turn your idea into a project",
    "STEAM Innovation Bootcamp elm, texnologiya, mühəndislik, incəsənət və riyaziyyatı birləşdirən dörd günlük intensiv proqramdır.":
      "STEAM Innovation Bootcamp is a four-day intensive programme that brings together science, technology, engineering, arts and mathematics.",
    "01 — Məqsəd": "01 — Goal", "İdeyadan": "From idea", "prototipə": "to prototype",
    "Tənqidi düşüncə, yaradıcılıq və komanda işini real problem üzərində öyrənmək.": "Learning critical thinking, creativity and teamwork on a real problem.",
    "02 — Kimlər": "02 — Who", "-ci sinif": "th grade", "nəfər": "people",
    "03 — Şərtlər": "03 — Requirements", "Onlayn qeydiyyat və ödəniş": "Online registration and payment",
    "4 günün hamısında iştirak": "Attend all 4 days", "Yarış qaydalarına əməl": "Follow the competition rules",

    // infosessions
    "Bootcamp öncəsi": "Before the Bootcamp", "İnfosessiyalar məktəbinizdə": "Info sessions at your school",
    "Yanvar": "January", "Fevral": "February", "Mart": "March", "Planlaşdırılıb": "Scheduled", "Tarix dəqiqləşdirilir": "Date to be confirmed",
    "Hədəf Liseyi": "Hadaf Lyceum", "Bakı İstanbul Liseyi": "Baku Istanbul Lyceum", "İdrak Liseyi": "Idrak Lyceum", "Evrika Liseyi": "Evrika Lyceum",
    "Dünya Məktəbi": "Dunya School", "Bakı Beynəlxalq Təhsil Kompleksi": "Baku International Education Complex",
    "Bakı Modern Təhsil Kompleksi": "Baku Modern Education Complex", "Müasir Təhsil Kompleksi (MTK)": "Modern Education Complex (MTK)",
    "Mətbuat pr. 54": "Matbuat Ave. 54", "İnşaatçılar pr. 98": "Inshaatchilar Ave. 98", "Moskva pr. 72": "Moscow Ave. 72", "Heydər Əliyev pr. 203": "Heydar Aliyev Ave. 203",
    "A. M. Şərifzadə küçəsi": "A. M. Sharifzade St.", "Asif Məhərrəmov küçəsi": "Asif Maharramov St.", "Zığ şossesi, 22-ci km": "Zigh Highway, 22nd km",
    "Onlayn · Zoom": "Online · Zoom", "Zoom ilə qoşul": "Join on Zoom",
    "Tezliklə yeni infosessiyalar əlavə olunacaq.": "New info sessions will be added soon.",
    "İnfosessiyaları yükləmək mümkün olmadı.": "Could not load the info sessions.",

    // topics
    "Mövzular": "Topics", "Problemini seç, həllini qur": "Pick your problem, build your solution",
    "Mövzular əvvəlcədən açıqlanmır. Hər komanda öz problemini Bootcamp-ın ilk günü püşkatma ilə alır, hamı eyni startdan başlayır.":
      "Topics are not revealed in advance. Each team draws its problem on the first day of the Bootcamp, so everyone starts from the same line.",
    "Sirli mövzular": "Secret topics", "20 mövzu · 20 komanda": "20 topics · 20 teams",
    "Komandanla gəl": "Come with your team", "5 nəfərlik komanda qeydiyyatdan keçir": "A team of 5 registers",
    "Püşk": "Draw", "Mövzular təsadüfi şəkildə seçilir": "Topics are chosen at random",
    "Öyrən və qur": "Learn and build", "Təlimlər + mentor dəstəyi ilə prototip hazırlanır": "A prototype is built with trainings + mentor support",
    "Səhnəyə çıx": "Take the stage", "Layihə münsiflərə təqdim edilir": "The project is presented to the jury",

    // trainings
    "Təlimlər": "Trainings", "Öyrən, sına, yarat": "Learn, test, create", "Başlanğıc": "Basics",
    "⏱ 1 saat": "⏱ 1 hour", "⏱ 45 dəq": "⏱ 45 min", "⏱ 1 saat 30 dəq": "⏱ 1 h 30 min", "⏱ 1 saat 15 dəq": "⏱ 1 h 15 min",
    "Layihəni planla, rolları böl, vaxtı idarə et.": "Plan the project, split the roles, manage the time.",
    "Layihə əsaslı öyrənmənin praktiki davamı.": "The practical continuation of project-based learning.",
    "Tənqidi təfəkkür, kreativlik, əməkdaşlıq, ünsiyyət.": "Critical thinking, creativity, collaboration, communication.",
    "Prototip üzərində iş": "Prototype work", "Praktika · mentor dəstəyi": "Practice · mentor support",
    "Texnologiya": "Technology", "Süni intellekt alətlərini layihədə tətbiq et.": "Apply AI tools in your project.",
    "Gələcəyin mühəndisi kimi düşünməyi öyrən.": "Learn to think like an engineer of the future.",
    "Sensor və komponentlərlə prototipi canlandır.": "Bring the prototype to life with sensors and components.",
    "Dayanıqlıq": "Sustainability", "Davamlı inkişaf məqsədlərini ideyana qat.": "Add the Sustainable Development Goals to your idea.",
    "DİM-ləri həllin dizaynına tətbiq et.": "Apply the SDGs to the design of your solution.",

    // competition cards
    "Yarış": "Competition", "Qaydalar, meyarlar, mükafatlar": "Rules, criteria, prizes", "Yarış qaydaları": "Competition rules",
    "Mövzu püşkatma ilə seçilir": "The topic is chosen by draw", "1-ci gün": "Day 1", "2-ci gün": "Day 2", "3-cü gün": "Day 3", "4-cü gün": "Day 4",
    "Hər şagird yalnız 1 komandada": "Each student in only 1 team", "5 nəfər": "5 people",
    "Həll bootcampda hazırlanır": "The solution is built at the bootcamp", "4 gün": "4 days",
    "Təqdimat vaxtı": "Presentation time", "[dəq]": "[min]", "Tam qaydalar": "Full rules",
    "Mükafatlandırma": "Prizes", "I yer — [mükafat]": "1st place — [prize]", "II yer — [mükafat]": "2nd place — [prize]", "III yer — [mükafat]": "3rd place — [prize]",
    "İştirak sertifikatı": "Certificate of participation", "Mükafatlar": "Prizes",
    "Qiymətləndirmə meyarları": "Judging criteria", "İnnovativlik": "Innovation", "Problemin həllinə təsir": "Impact on the problem",
    "Texniki icra / prototip": "Technical execution / prototype", "Təqdimat və komanda işi": "Presentation and teamwork", "Meyarlar": "Criteria",

    // registration plans
    "İştirak formanı seç": "Choose how you take part",
    "Qeydiyyat və ödəniş tam onlayndır. Uğurlu ödənişdən sonra e-poçtuna təsdiq məktubu göndəriləcək.":
      "Registration and payment are fully online. After a successful payment, a confirmation email will be sent to you.",
    "Fərdi": "Individual", "1 nəfər": "1 person", "Tək iştirak edən şagirdlər üçün": "For students taking part on their own",
    "Hər şagird yalnız 1 dəfə qeydiyyat": "Each student registers only once", "Bütün təlimlər və mentorluq daxil": "All trainings and mentoring included",
    "TÖVSİYƏ OLUNUR": "RECOMMENDED", "Komanda": "Team", "Komanda hazır, özü qeydiyyatdan keçir": "The team is ready and registers together",
    "Məsul şəxs vahid ödəniş edir": "One responsible person makes a single payment", "Maks. 5 nəfər · 1 şagird = 1 komanda": "Max. 5 people · 1 student = 1 team",

    // agenda
    "4 gün — ideyadan təqdimata": "4 days — from idea to presentation", "Final": "Final",
    "Açılış, püşkatma və ilk təlimlər": "Opening, draw and first trainings", "Açılış": "Opening",
    "Bootcamp-ın məqsədi, qaydaları və 4 günlük proqramla tanışlıq.": "Introduction to the Bootcamp's goal, rules and 4-day programme.",
    "Təlim": "Training", "Layihənin planlaşdırılması, rolların bölüşdürülməsi və vaxtın idarə olunması.": "Planning the project, sharing roles and managing time.",
    "Püşkatma": "Draw", "20 komanda üçün mövzuların püşkatma yolu ilə seçilməsi.": "Topics for the 20 teams are chosen by draw.",
    "Qısa fasilə": "Short break", "Layihə əsaslı öyrənmə yanaşmasının davamı.": "Continuation of the project-based learning approach.",
    "Nahar fasiləsi": "Lunch break", "Tənqidi təfəkkür, kreativlik, əməkdaşlıq və kommunikasiya bacarıqları.": "Critical thinking, creativity, collaboration and communication skills.",
    "Praktika": "Practice", "İdeyanın dəqiqləşdirilməsi və prototipin planlaşdırılması.": "Refining the idea and planning the prototype.",
    "Rəylərin toplanması": "Feedback", "Rəy": "Feedback", "Günün yekunu və iştirakçılardan rəy sorğusu.": "Wrap-up of the day and a feedback survey for participants.",
    "2-ci günün proqramı əlavə ediləcək.": "The day 2 programme will be added.", "3-cü günün proqramı əlavə ediləcək.": "The day 3 programme will be added.",
    "4-cü günün proqramı əlavə ediləcək.": "The day 4 programme will be added.",
    "1-Cİ GÜN": "DAY 1", "2-Cİ GÜN": "DAY 2", "3-CÜ GÜN": "DAY 3", "4-CÜ GÜN": "DAY 4",
    "AI, mühəndislik və elektronika": "AI, engineering and electronics",
    "Süni intellektin əsasları və AI alətlərinin layihələrdə istifadəsi.": "AI basics and using AI tools in projects.",
    "Gələcəyin mühəndislik sahələri və mühəndis düşüncə tərzi.": "Engineering fields of the future and the engineering mindset.",
    "Elektron komponentlər, sensorlar və onların prototipdə istifadəsi.": "Electronic components, sensors and using them in the prototype.",
    "Prototipin ilk versiyası üzərində işə başlanılması.": "Starting work on the first version of the prototype.",
    "Günün yekunu və rəy sorğusu.": "Wrap-up of the day and a feedback survey.",
    "Davamlı inkişaf və prototip": "Sustainable development and prototype",
    "Davamlı inkişaf məqsədləri və onların layihə ideyalarında nəzərə alınması.": "The Sustainable Development Goals and taking them into account in project ideas.",
    "Layihə ideyalarının hazırlanmasında davamlı inkişaf məqsədləri.": "Sustainable Development Goals in shaping project ideas.",
    "Sınaq və düzəlişlər, mentorlarla aralıq yoxlama.": "Testing and fixes, a mid-point check with mentors.",
    "Prototipin tamamlanması": "Completing the prototype", "Prototipin işlək vəziyyətə gətirilməsi.": "Getting the prototype into working order.",
    "Təqdimat və mükafatlandırma": "Presentations and awards",
    "Prototiplərin yekunlaşdırılması": "Finalising the prototypes", "Son düzəlişlər və prototipin təqdimata hazırlanması.": "Final fixes and getting the prototype ready to present.",
    "Təqdimata hazırlıq və məşq": "Presentation prep and rehearsal", "Təqdimat slaydlarının hazırlanması və çıxışın məşqi.": "Preparing the presentation slides and rehearsing the talk.",
    "Təqdimat və qiymətləndirmə": "Presentations and judging", "Qiymətləndirmə": "Judging",
    "1–20-ci komandaların münsiflər heyəti qarşısında çıxışı.": "Teams 1–20 present to the jury.",
    "Qalib komandaların təqdimatı": "Winning teams present", "Ən yüksək bal toplayan komandalar layihələrini yenidən təqdim edir.": "The top-scoring teams present their projects again.",
    "Mükafatlandırma və bağlanış": "Awards and closing", "Qaliblərin elan olunması, mükafatlandırma və bağlanış.": "Announcing the winners, awards and closing.",

    // organiser, partners, team
    "Təşkilatçı": "Organiser", "STEAM Azərbaycan": "STEAM Azerbaijan",
    "Elm, texnologiya, mühəndislik, incəsənət və riyaziyyatın inteqrasiyalı tədrisinə əsaslanan milli təhsil layihəsi.":
      "A national education project based on the integrated teaching of science, technology, engineering, arts and mathematics.",
    "Tərəfdaşlar": "Partners", "Tərəfdaş loqosu": "Partner logo", "ARTİ – Təhsil İnstitutu": "ARTI – Institute of Education",
    "Elm və Təhsil Nazirliyi": "Ministry of Science and Education", "İnnovasiya və Rəqəmsal İnkişaf Agentliyi": "Innovation and Digital Development Agency",
    "Heyət": "Team", "Bootcamp komandası": "The Bootcamp team", "Təlimçilər": "Trainers",
    "PBL, 4C, AI, mühəndislik, elektronika və davamlı inkişaf üzrə təlimləri aparan mütəxəssislər.":
      "Experts who lead the trainings on PBL, 4C, AI, engineering, electronics and sustainable development.",
    "Adlar tezliklə açıqlanacaq →": "Names will be announced soon →", "Mentorlar": "Mentors",
    "Hər addımda yanınızdadırlar: ideyanı sınayır, istiqamət verir və prototipi gücləndirirlər.":
      "They are with you at every step: testing the idea, giving direction and strengthening the prototype.",
    "Münsiflər heyəti": "Jury", "Yekun təqdimatları meyarlar əsasında qiymətləndirəcək peşəkar münsiflər heyəti.":
      "A professional jury that will judge the final presentations against the criteria.",

    // FAQ
    "Tez-tez verilən suallar": "Frequently asked questions", "Qeydiyyat nə vaxt açılır?": "When does registration open?",
    "Mövzunu necə seçirik?": "How do we choose the topic?", "Ödəniş onlayndır?": "Is payment online?",
    "Sualının cavabını tapmadın?": "Didn't find your answer?", "Bizə yaz → bootcamp@edu.az": "Write to us → bootcamp@edu.az",
    "Ödəniş": "Payment", "İştirak": "Participation", "Kimlər iştirak edə bilər?": "Who can take part?",
    "9–12-ci sinif şagirdləri fərdi və ya komanda şəklində qeydiyyatdan keçə bilər.": "Students in grades 9–12 can register individually or as a team.",
    "Qeydiyyat prosesi necədir?": "How does registration work?", "Cavab əlavə ediləcək.": "The answer will be added.",
    "Komandada neçə nəfər ola bilər?": "How many people can be in a team?", "Mövzular əvvəlcədən məlum olacaq?": "Will the topics be known in advance?",
    "Ödənişi necə edə bilərəm?": "How can I pay?", "Sertifikat veriləcək?": "Will there be a certificate?", "Noutbuk gətirmək lazımdır?": "Do I need to bring a laptop?",

    // contact page
    "Əlaqə — STEAM Innovation Bootcamp": "Contact — STEAM Innovation Bootcamp", "Bizimlə əlaqə": "Contact us",
    "Bizi izləyin": "Follow us", "Mesaj göndərin": "Send a message", "Ad, soyad": "Full name", "Ad və soyadını yaz.": "Write your first and last name.",
    "E-poçt": "Email", "Düzgün e-poçt ünvanı yaz.": "Write a valid email address.", "Mövzu": "Topic", "Mövzunu seçin": "Choose a topic",
    "İnfosessiya": "Info session", "Tərəfdaşlıq": "Partnership", "Digər": "Other", "Mövzu seç.": "Choose a topic.",
    "Mesaj": "Message", "Mesaj ən azı 10 simvol olmalıdır.": "The message must be at least 10 characters.", "Mesajı göndər": "Send message",
    "məs. Aysel Məmmədova": "e.g. Aysel Mammadova", "Sualınızı və ya mesajınızı yazın...": "Write your question or message...",
    "Göndərilir…": "Sending…",
    "Mesajın göndərildi. Tezliklə cavab verəcəyik. Təşəkkür edirik!": "Your message was sent. We will reply soon. Thank you!",
    "Mesaj göndərilmədi. Xanaları yoxlayıb yenidən cəhd edin.": "The message was not sent. Check the fields and try again.",
    "Çox sayda cəhd edildi. 10 dəqiqə sonra yenidən yoxlayın.": "Too many attempts. Please try again in 10 minutes.",
    "Serverə qoşulmaq alınmadı. Bir az sonra yenidən cəhd edin.": "Could not reach the server. Please try again shortly.",

    // rules page
    "Qaydalar — STEAM Innovation Bootcamp": "Rules — STEAM Innovation Bootcamp", "Bootcamp qaydaları": "Bootcamp rules", "Bu səhifədə": "On this page",
    "İştirak qaydaları": "Participation rules", "Təhlükəsizlik qaydaları": "Safety rules", "Ümumi qaydalar": "General rules",
    "Qayda ilə bağlı sualın var?": "Have a question about the rules?",
    "Kimlər qoşula bilər və qeydiyyat necə aparılır.": "Who can join and how registration works.",
    "Kimlər iştirak edə bilər": "Who can take part", "9–12-ci sinif şagirdləri fərdi və ya komanda şəklində qoşula bilər.": "Students in grades 9–12 can join individually or as a team.",
    "Komandanın tərkibi": "Team make-up", "Hər komandada 5 nəfər olur. Bir şagird yalnız bir komandanın üzvü ola bilər.": "Each team has 5 people. A student can be a member of only one team.",
    "Fərdi qeydiyyat": "Individual registration", "Komandası olmayan iştirakçıları komandalara təşkilatçılar yerləşdirir.": "Organisers place participants without a team into teams.",
    "Qeydiyyat və ödəniş": "Registration and payment",
    "Yer yalnız onlayn qeydiyyat və ödəniş tamamlandıqdan sonra təsdiqlənir. Təkrar qeydiyyatlar ləğv edilir.": "A place is confirmed only after online registration and payment are complete. Duplicate registrations are cancelled.",
    "Bütün günlərdə iştirak məcburidir. Gələ bilmirsənsə, təşkilatçılara əvvəlcədən xəbər ver.": "Attendance on all days is required. If you can't come, let the organisers know in advance.",
    "Emalatxanada və avadanlıqla işləyərkən diqqət et.": "Be careful in the workshop and when working with equipment.",
    "Avadanlıqdan istifadə": "Using equipment", "Alətlərdən yalnız mentorun icazəsi və nəzarəti ilə istifadə et.": "Use tools only with a mentor's permission and supervision.",
    "Qoruyucu vasitələr": "Protective gear", "Lehimləmə və kəsmə işlərində eynək və əlcək mütləqdir.": "Goggles and gloves are required for soldering and cutting.",
    "Elektrik təhlükəsizliyi": "Electrical safety", "Dövrəni qurarkən enerji mənbəyini ayır, açıq naqillərə toxunma.": "Disconnect the power source while building a circuit and don't touch bare wires.",
    "İş yeri": "Workspace", "İş masanı səliqəli saxla, keçidləri çanta və kabellərlə tutma.": "Keep your desk tidy and don't block walkways with bags or cables.",
    "Fövqəladə hal": "Emergencies", "Hər hansı xəsarət və ya nasazlıqda dərhal mentora xəbər ver.": "Tell a mentor immediately about any injury or fault.",
    "Bootcamp boyu hamının əməl etdiyi davranış qaydaları.": "Code of conduct everyone follows throughout the Bootcamp.",
    "Vaxta riayət": "Punctuality", "Sessiyalara vaxtında gəl. Gecikmələr komanda balına təsir edə bilər.": "Come to sessions on time. Being late can affect the team's score.",
    "Hörmət": "Respect", "Komanda yoldaşlarına, mentorlara və digər komandalara hörmətlə yanaş.": "Treat teammates, mentors and other teams with respect.",
    "Orijinallıq": "Originality", "Həll bootcamp zamanı komanda tərəfindən hazırlanmalıdır. Hazır layihələr qəbul edilmir.": "The solution must be made by the team during the bootcamp. Ready-made projects are not accepted.",
    "Telefon istifadəsi": "Phone use", "Təlimlər zamanı telefonlar səssiz rejimdə olmalıdır.": "Phones must be on silent during trainings.",
    "Foto və video": "Photos and video", "Bootcamp zamanı çəkilən foto və videolar sosial mediada paylaşıla bilər.": "Photos and videos taken during the Bootcamp may be shared on social media.",
    "Qaliblər və bütün iştirakçılar nə qazanır.": "What the winners and all participants receive.",
    "I yer": "1st place", "II yer": "2nd place", "III yer": "3rd place",
    "[mükafat] — qalib komandanın hər üzvünə.": "[prize] — for every member of the winning team.",
    "[mükafat] — ikinci yeri tutan komandaya.": "[prize] — for the second-place team.",
    "[mükafat] — üçüncü yeri tutan komandaya.": "[prize] — for the third-place team.",
    "4 günün hamısında iştirak edən hər kəs sertifikat alır.": "Everyone who attends all 4 days receives a certificate.",
    "Mükafatların təqdimi": "Award ceremony", "Mükafatlar son gün, final təqdimatlarından sonra verilir.": "Prizes are awarded on the last day, after the final presentations.",
    "Münsiflər həlləri bu meyarlarla qiymətləndirir.": "The jury judges solutions by these criteria.",
    "İnnovativlik — [%]": "Innovation — [%]", "İdeya nə qədər yeni və yaradıcıdır?": "How new and creative is the idea?",
    "Problemin həllinə təsir — [%]": "Impact on the problem — [%]", "Həll seçilmiş problemi real olaraq nə qədər həll edir?": "How well does the solution really solve the chosen problem?",
    "Texniki icra / prototip — [%]": "Technical execution / prototype — [%]", "Prototip işləyirmi və texniki cəhətdən nə qədər yaxşı qurulub?": "Does the prototype work, and how well is it built technically?",
    "Təqdimat və komanda işi — [%]": "Presentation and teamwork — [%]", "Komanda ideyasını nə qədər aydın təqdim edir və birlikdə işləyir?": "How clearly does the team present its idea, and how well does it work together?",
    "← Əvvəlki": "← Previous", "Növbəti →": "Next →"
  };

  // patterns for text that contains numbers or names
  const RULES = [
    [/^(\d+) nömrəli məktəb$/, "School No. $1"],
    [/^Mövzu #(\d+): sualı göstər$/, "Topic #$1: show the question"],
    [/^Tərəfdaşlar, səhifə (\d+)$/, "Partners, page $1"],
    [/^Parol: (.+)$/, "Password: $1"]
  ];

  const toEN = (az) => {
    const key = az.replace(/\s+/g, " ").trim();
    if (!key) return null;
    if (EN[key]) return EN[key];
    for (const [re, out] of RULES) if (re.test(key)) return key.replace(re, out);
    return null;
  };

  const ATTRS = ["placeholder", "aria-label", "alt", "title"];
  const textOrig = new WeakMap(); // text node -> original Azerbaijani
  const written = new WeakMap();  // text node -> the value this script last wrote (so our own edits are not mistaken for new text)
  let lang = localStorage.getItem("lang") === "en" ? "en" : "az";
  let busy = false; // kept for clarity; the written map does the real guarding

  function setText(node) {
    if (!textOrig.has(node)) textOrig.set(node, node.nodeValue);
    const az = textOrig.get(node);
    let next = az;
    if (lang === "en") {
      const en = toEN(az);
      if (en) next = az.replace(az.trim(), en); // keep the spaces around the text
    }
    if (node.nodeValue !== next) node.nodeValue = next;
    written.set(node, next);
  }

  function setAttrs(el) {
    el.__i18n = el.__i18n || {};
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      if (!(a in el.__i18n)) el.__i18n[a] = el.getAttribute(a);
      const az = el.__i18n[a];
      const next = lang === "en" ? toEN(az) || az : az;
      if (el.getAttribute(a) !== next) el.setAttribute(a, next);
    }
  }

  function translate(root) {
    busy = true;
    if (root.nodeType === 3) setText(root);
    else {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement && n.parentElement.closest("script, style") ? 2 : 1)
      });
      let n;
      while ((n = walker.nextNode())) setText(n);
      if (root.matches && root.matches(ATTRS.map((a) => `[${a}]`).join(","))) setAttrs(root);
      root.querySelectorAll && root.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(",")).forEach(setAttrs);
    }
    busy = false;
  }

  function apply() {
    document.documentElement.lang = lang;
    if (!document.__titleAZ) document.__titleAZ = document.title;
    document.title = lang === "en" ? toEN(document.__titleAZ) || document.__titleAZ : document.__titleAZ;
    translate(document.body);
    document.querySelectorAll(".lang button").forEach((b) => {
      const on = b.textContent.trim().toLowerCase() === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on);
    });
  }

  // text added later by other scripts (info sessions, form messages) gets translated too
  new MutationObserver((list) => {
    if (busy) return;
    for (const m of list) {
      if (m.type === "characterData") {
        if (written.get(m.target) === m.target.nodeValue) continue;
        textOrig.set(m.target, m.target.nodeValue); // a script wrote new Azerbaijani text
        translate(m.target);
      } else m.addedNodes.forEach((n) => {
        if (n.nodeType === 3) textOrig.delete(n);
        if (n.nodeType === 1 || n.nodeType === 3) translate(n);
      });
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  document.querySelectorAll(".lang button").forEach((b) =>
    b.addEventListener("click", () => {
      lang = b.textContent.trim().toLowerCase() === "en" ? "en" : "az";
      localStorage.setItem("lang", lang);
      apply();
    })
  );

  apply();
})();
