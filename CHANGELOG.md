# Changelog · מה חדש

## 1.22.1

### What's new
- 🏷️ **New display name: "Denon Controls"** – in Homebridge UI the plugin is now called **Denon Controls**, like the other Controls plugins. The npm package name stays the same, so updating is safe and nothing in your setup changes.

### מה חדש
- 🏷️ **שם תצוגה חדש: "Denon Controls"** – ב-Homebridge UI הפלאגין נקרא עכשיו **Denon Controls**, כמו שאר פלאגיני ה-Controls. שם החבילה ב-npm נשאר זהה, ולכן העדכון בטוח ושום דבר בהגדרות לא משתנה.

## 1.22.0

### What's new
- 🌐 **The whole settings screen is now translated** – the connection fields (receiver IP, Telnet port, poll interval, name), the amp and its group names, the auto-scan switches and the **Additional receivers** editor now live in the translated part of the screen, in all 14 languages. Add, edit and remove extra receivers right there.
- Only the "Advanced: your own groups" form at the bottom stays in English (Homebridge's own form).
- Nothing changes in how the plugin works. All your existing values are kept exactly as they are.

### מה חדש
- 🌐 **כל מסך ההגדרות מתורגם עכשיו** – שדות החיבור (כתובת IP, פורט Telnet, מרווח סריקה, שם), המגבר ושמות הקבוצות שלו, מתגי הסריקה האוטומטית והעורך של **מקלטים נוספים** נמצאים עכשיו בחלק המתורגם, בכל 14 השפות. אפשר להוסיף, לערוך ולמחוק מקלטים נוספים ישירות שם.
- רק הטופס "מתקדם: קבוצות משלך" בתחתית נשאר באנגלית (הטופס של Homebridge עצמו).
- בפעולת הפלאגין לא השתנה כלום. כל הערכים הקיימים שלך נשמרים בדיוק כמו שהם.

## 1.21.0

### What's new
- 🌐 **Settings screen in your language** – a new language selector at the top of the plugin's settings lets you pick: English (default), Hebrew, Arabic, French, German, Spanish, Portuguese, Russian, Ukrainian, Greek, Georgian, Hindi, Chinese or Japanese. The choice is saved with your settings. Hebrew and Arabic switch to right-to-left. Nothing changes in how the plugin works, and existing setups are untouched.
- Note: the Homebridge form below the custom section and the "What's new" / community banners stay in English and Hebrew.

### מה חדש
- 🌐 **מסך ההגדרות בשפה שלך** – בורר שפה חדש בראש מסך ההגדרות של הפלאגין: אנגלית (ברירת מחדל), עברית, ערבית, צרפתית, גרמנית, ספרדית, פורטוגזית, רוסית, אוקראינית, יוונית, גאורגית, הינדי, סינית ויפנית. הבחירה נשמרת עם ההגדרות. עברית וערבית מוצגות מימין לשמאל. פעולת הפלאגין לא משתנה וההגדרות הקיימות לא נפגעות.
- שימו לב: הטופס של Homebridge מתחת לחלק המותאם, וכן הבאנרים של "מה חדש" והקהילה, נשארים באנגלית ועברית.

## 1.20.2

### What's new
- 📢 **A bigger WhatsApp channel banner** – the **Apple Home Israel WhatsApp channel** is now big at the very top of the settings screen and the guide, and every link has its network's own logo: WhatsApp, Facebook, Telegram, Instagram and TikTok. Nothing changes in how the plugin works.

### מה חדש
- 📢 **באנר גדול לערוץ הוואטסאפ** – **ערוץ הוואטסאפ של בית חכם – Apple Home Israel** מופיע עכשיו בגדול בראש מסך ההגדרות והמדריך, וליד כל קישור יש את הסמל של הרשת: וואטסאפ, פייסבוק, טלגרם, אינסטגרם וטיקטוק. בפעולת הפלאגין לא השתנה כלום.

## 1.20.1

### What's new
- **A short explanation under every Extras switch** (bass / treble / subwoofer, sleep timer, HEOS playback, Home remote) saying what it does.

### מה חדש
- **הסבר קצר מתחת לכל מתג בתוספות** (בס / טרבל / סאבוופר, טיימר שינה, ניגון HEOS, שלט ב-Home) שמסביר מה הוא עושה.


## 1.20.0

### What's new
- **HEOS playback** (off by default; switch it on under **Extras**): switches for **Play / Pause**, **Next** and **Previous**, plus a **Now playing** switch. The song and artist are written to the Homebridge log and used as the switch name where Home refreshes it (Home has no official place to show a song title).

### מה חדש
- **ניגון HEOS** (כבוי כברירת מחדל; מדליקים תחת **Extras**): מתגי **הפעלה / השהיה**, **הבא** ו**הקודם**, ומתג **מה מתנגן עכשיו**. השיר והאמן נרשמים ביומן של Homebridge ומשמשים כשם המתג במקומות ש-Home מרענן (ב-Home אין מקום רשמי להצגת שם שיר).


## 1.19.0

### What's new
All three are **off by default**; switch them on under **Extras** in the settings (arrow ▾ for the options).
- **Bass, treble and subwoofer** as lamps in Apple Home (50% = flat). Choose which of the three to add and the name.
- **Sleep timer:** one switch per time (default 30, 60 and 90 minutes; you can set your own list). Turning one off cancels the timer.
- **Home remote buttons:** the arrows, OK, back and menu of the remote in Apple Home control the receiver's on-screen menu.

### מה חדש
שלושתן **כבויות כברירת מחדל**; מדליקים אותן תחת **Extras** בהגדרות (חץ ▾ לאפשרויות).
- **בס, טרבל וסאבוופר** כמנורות ב-Apple Home (50% = ישר). בוחרים אילו מהשלושה להוסיף ואת השם.
- **טיימר שינה:** מתג לכל זמן (ברירת מחדל 30, 60 ו-90 דקות; אפשר רשימה משלך). כיבוי מתג מבטל את הטיימר.
- **כפתורי השלט ב-Home:** החצים, OK, חזרה ותפריט של השלט ב-Apple Home שולטים בתפריט שעל המסך של המקלט.


## 1.18.0

### What's new
- **More than one receiver.** New section **Additional receivers** (under the settings, closed by default). Add a name and an IP and the plugin creates a full set of tiles for that receiver (sound mode groups, volume dimmer, amp tile, input switches, stations), all named after it. Your first receiver is not changed. Off unless you add one.
- **Test connection** button: shows whether the receiver answers over Telnet (power, volume, mode, input) and over HEOS (model, firmware, name).
- **Model in the log:** the plugin now logs the receiver model and firmware (from HEOS). Marantz and other Denon models use the same commands.
- **New ready-made group "DENON ATMOS AURO"** for other models (Dolby Atmos, Auro-3D, Auro-2D Surround). It is **off by default** and untested on the X2400H; fix a command in the ▾ panel if your model differs.

### מה חדש
- **יותר ממקלט אחד.** חלק חדש **Additional receivers** (בהגדרות, סגור כברירת מחדל). מוסיפים שם וכתובת IP והפלאגין יוצר ערכת אריחים שלמה למקלט הזה (קבוצות צליל, דימר עוצמה, אריח מגבר, מתגי קלט, תחנות), כולם בשם המקלט. המקלט הראשון שלך לא משתנה. כבוי עד שמוסיפים מקלט.
- **כפתור "בדוק חיבור":** מראה אם המקלט עונה ב-Telnet (הדלקה, עוצמה, מצב, קלט) וב-HEOS (דגם, קושחה, שם).
- **הדגם ביומן:** הפלאגין רושם עכשיו את דגם המקלט והקושחה (מ-HEOS). Marantz ודגמי Denon אחרים משתמשים באותן פקודות.
- **קבוצה מוכנה חדשה "DENON ATMOS AURO"** לדגמים אחרים (Dolby Atmos, Auro-3D, Auro-2D Surround). היא **כבויה כברירת מחדל** ולא נבדקה על X2400H; אם הפקודה שונה בדגם שלך, מתקנים אותה בחץ ▾.


## 1.17.0

### What's new
- **Two separate input lists** in the settings screen: **Inputs inside the amp tile** (the Television input list) and **Input switches** (which inputs also get a switch in the "DENON Inputs" tile). Switch all off in the second list for no input switches.
- **Nothing you set up moves:** until you change the switch list it follows your old list, so your existing tiles and automations stay as they are.

### מה חדש
- **שתי רשימות נפרדות לקלטים** במסך ההגדרות: **קלטים בתוך אריח המגבר** (רשימת הקלטים של הטלוויזיה) ו-**מתגי קלט** (אילו קלטים יקבלו גם מתג באריח "DENON Inputs"). כבה הכול ברשימה השנייה כדי שלא יהיו מתגי קלט.
- **שום דבר שהגדרת לא זז:** עד שתשנה את רשימת המתגים היא עוקבת אחרי הרשימה הישנה שלך, כך שהאריחים והאוטומציות הקיימים נשארים כמו שהם.


## 1.16.0

### What's new
- **Volume dimmer is now an on/off switch** in the plugin's own settings section (like the other switches), instead of a checkbox further down.
- **Arrow ▾ under it** opens the dimmer's settings: **Name** (tap the name or ✎) and **Maximum volume** (1-98; 100% in Home equals this value). Your existing settings are kept.

### מה חדש
- **דימר העוצמה הוא עכשיו מתג הדלקה/כיבוי** בחלק ההגדרות של הפלאגין (כמו שאר המתגים), במקום תיבת סימון בהמשך המסך.
- **חץ ▾ מתחתיו** פותח את ההגדרות של הדימר: **שם** (לוחצים על השם או על ✎) ו**עוצמה מרבית** (1-98; 100% ב-Home שווה לערך הזה). ההגדרות הקיימות שלך נשמרות.


## 1.15.3

### What's new
- **Fixed: the volume dimmer settings and the amp settings were missing** from the settings screen (only the titles showed). "Add volume accessory", its name and "Maximum volume", and the amp options are visible again.

### מה חדש
- **תיקון: ההגדרות של דימר הווליום ושל המגבר לא הופיעו** במסך ההגדרות (רק הכותרות). עכשיו רואים שוב את "Add volume accessory", את השם ואת "Maximum volume", ואת אפשרויות המגבר.


## 1.15.2

### What's new
- **Step-by-step guide "How to use the plugin"** in the README (English, then Hebrew): install, connect, scan, ready-made groups, rename, per-mode settings, automations.

### מה חדש
- **מדריך צעד אחר צעד "איך משתמשים בפלאגין"** ב-README (אנגלית ואחריה עברית): התקנה, חיבור, סריקה, קבוצות מוכנות, שינוי שם, הגדרות לכל מצב ואוטומציות.


## 1.15.1

### What's new
- **A pencil ✎ next to every name** in the ready-made groups, so it is clear that you can rename it. Tap the name or the pencil, type the new name and it is saved.

### מה חדש
- **עיפרון ✎ ליד כל שם** בקבוצות המוכנות, כדי שיהיה ברור שאפשר לשנות אותו. לוחצים על השם או על העיפרון, מקלידים שם חדש וזה נשמר.


## 1.15.0

### What's new
- **An arrow under each switch for its own settings.** Next to every sound mode in the ready-made groups there is now a **▾** arrow. Open it to set the volume of that mode and, if you need to, its manual settings: **Command**, **Status regex** and **Button without status**. Leave a field empty to use the default. Changing them never moves the switch, so automations keep working.
- That means you no longer need your own groups to change how a single mode works.

### מה חדש
- **חץ מתחת לכל מתג עם ההגדרות שלו.** ליד כל מצב צליל בקבוצות המוכנות יש עכשיו חץ **▾**. פותחים אותו כדי לקבוע את העוצמה של המצב ואם צריך גם את ההגדרות הידניות שלו: **Command**, **Status regex** ו-**Button without status**. משאירים שדה ריק כדי להשתמש בברירת המחדל. שינוי בהם לא מזיז את המתג, ולכן האוטומציות ממשיכות לעבוד.
- כך כבר אין צורך בקבוצות משלך כדי לשנות איך מצב בודד עובד.


## 1.14.0

### What's new
- **A volume for each sound mode.** Under every mode in the ready-made groups there is now a **Volume when selected** field. When you switch to that mode, the plugin sets the receiver to that volume. Leave it empty to keep the volume as it is. It is only applied when the amp is on, and it never goes above your **Maximum volume** (the same safety limit as the volume lamp).
- **Your own groups moved to a collapsed "Advanced" section.** The technical fields (Name, Command, Status regex) are no longer in your way. Your own groups still work exactly as before, and they have the same volume field.
- The button that switches your own groups to the ready-made ones keeps any volume you set.

### מה חדש
- **עוצמה לכל מצב צליל.** מתחת לכל מצב בקבוצות המוכנות יש עכשיו שדה **עוצמה כשהמצב נבחר**. כשעוברים למצב הזה, הפלאגין מכוון את המקלט לעוצמה הזאת. משאירים ריק כדי לא לגעת בעוצמה. היא מוחלת רק כשהמגבר דלוק, ואף פעם לא עוברת את **העוצמה המרבית** שלך (אותה הגבלת בטיחות של מנורת הווליום).
- **הקבוצות שהגדרת בעצמך עברו לחלק "Advanced" סגור.** השדות הטכניים (Name, Command, Status regex) כבר לא מפריעים. הקבוצות שלך ממשיכות לעבוד בדיוק כמו קודם, ויש בהן את אותו שדה עוצמה.
- הכפתור שמחליף את הקבוצות שלך בקבוצות המוכנות שומר כל עוצמה שקבעת.


## 1.13.0

### What's new
- **Switch from your own groups to the ready-made ones with one button.** If you built Movie, Music, Game and Pure groups by hand, the settings screen now has **Use switches instead of my own groups**. The plugin first checks that each group is the same as the ready-made one (same name, same modes in the same places). The ones that are the same are replaced, and their tiles and automations stay exactly as they are. Anything that differs stays your own group, and the screen says why.
- After the switch you manage those groups with iPhone-style switches, like the other lists.

### מה חדש
- **מעבר מהקבוצות שבנית בעצמך לקבוצות המוכנות בלחיצה אחת.** אם בנית ידנית קבוצות Movie, Music, Game ו-Pure, במסך ההגדרות יש עכשיו כפתור **עבור למתגים במקום הקבוצות שלי**. הפלאגין בודק קודם שכל קבוצה זהה לקבוצה המוכנה (אותו שם, אותם מצבים באותם מקומות). הקבוצות הזהות מוחלפות, והאריחים והאוטומציות שלהן נשארים בדיוק כמו שהם. מה שלא זהה נשאר כקבוצה שלך, והמסך מסביר למה.
- אחרי המעבר מנהלים את הקבוצות האלה עם מתגים בסגנון אייפון, כמו ברשימות האחרות.


## 1.12.0

### What's new
- **Ready-made sound mode groups now use iPhone-style switches.** In the settings screen, every group, every mode and All Zone Stereo is a switch, and you tap a name to rename it. The name prefix is a simple field. The old checkbox form for these groups is gone (your saved choices are kept).
- Same idea as the lists of inputs, stations and sound modes: one clear list, one switch per item.

### מה חדש
- **קבוצות הצליל המוכנות עם מתגים בסגנון אייפון.** במסך ההגדרות כל קבוצה, כל מצב ו-All Zone Stereo הם מתג, ולחיצה על שם משנה אותו. קידומת השם היא שדה פשוט. הטופס הישן עם תיבות הסימון לקבוצות האלה הוסר (הבחירות ששמרת נשמרות).
- אותו רעיון כמו ברשימות הקלטים, התחנות ומצבי הצליל: רשימה אחת ברורה, מתג אחד לכל פריט.


## 1.11.0

### What's new
- **Sound modes the receiver reported.** The receiver cannot give a list of its sound modes, so the plugin now learns them: every time the sound mode changes (remote, Denon app or Home), the plugin remembers it. In the settings screen a new list shows the modes that are in no group yet, marked **NEW**, each with a switch. Switch one on to add it to an extra group (`DENON OTHER`), press **Save** and restart Homebridge.
- Each added mode keeps a fixed place, so removing one never moves the others or breaks automations.

### מה חדש
- **מצבי צליל שהמקלט דיווח עליהם.** המקלט לא יכול למסור רשימה של מצבי הצליל שלו, ולכן הפלאגין עכשיו לומד אותם: בכל פעם שמצב הצליל משתנה (שלט, אפליקציית Denon או הבית), הפלאגין זוכר אותו. במסך ההגדרות יש רשימה חדשה של מצבים שעדיין לא נמצאים באף קבוצה, מסומנים **NEW**, ולכל אחד מתג. מדליקים מתג כדי להוסיף מצב לקבוצה נוספת (`DENON OTHER`), לוחצים **Save** ומפעילים מחדש את Homebridge.
- לכל מצב שנוסף יש מקום קבוע, ולכן הסרה של מצב לא מזיזה את האחרים ולא שוברת אוטומציות.


## 1.10.0

### What's new
- **"Scan the receiver now" button in the settings screen.** Press it and the plugin asks the receiver for every input and every HEOS favorite and shows them in the lists with switches. New ones are marked **NEW**. Switch off what you do not want, press **Save** and restart Homebridge. No more waiting for a restart just to see what the receiver has.
- If no IP is set, the button looks for the receiver on the network by itself.

### מה חדש
- **כפתור "סרוק את המקלט עכשיו" במסך ההגדרות.** לוחצים והפלאגין שואל את המקלט אילו קלטים ואילו מועדפי HEOS יש לו, ומציג אותם ברשימות עם מתגים. החדשים מסומנים **NEW**. מכבים מה שלא רוצים, לוחצים **Save** ומפעילים מחדש את Homebridge. אין יותר צורך להפעיל מחדש רק כדי לראות מה יש במקלט.
- אם לא הוגדרה כתובת IP, הכפתור מחפש את המקלט ברשת בעצמו.


## 1.9.6

### What's new
- **Certified by Homebridge.** The plugin passed the Homebridge review, and its "Certified by Homebridge" badge is now in the README. The plugin icon and the Donate heart show in the Homebridge UI.
- Fixed the picture at the top of the README, which did not load on GitHub.

### מה חדש
- **Certified by Homebridge.** הפלאגין עבר את הבדיקה של Homebridge, ותג "Certified by Homebridge" נוסף ל-README. האייקון ולב התרומה מוצגים ב-Homebridge UI.
- תוקנה התמונה בראש ה-README, שלא נטענה ב-GitHub.


## 1.9.5

### What's new
- **No more "stale" removal after a skipped group.** If a group in your settings is skipped (no name, duplicate or broken), nothing is removed from the Home app any more, so rooms and automations are safe. The log says what to fix.
- **A skipped mode keeps its place.** A mode without a name no longer shifts the modes after it, so their automations keep choosing the same mode.
- **"No Response" in Home when the receiver cannot be reached.** Instead of a stale state, Home shows "No Response", and one warning is written to the log (plus one line when the receiver is back).
- **Removed modes disappear from your own groups too.** A mode you delete from one of your groups is now removed from the Home app, not only in the ready-made groups.
- An empty (`null`) entry in `groups` no longer stops Homebridge when the ready-made groups are on.

### מה חדש
- **אין יותר מחיקה של אביזרים "ישנים" כשקבוצה דולגה.** אם קבוצה בהגדרות דולגה (בלי שם, כפולה או שבורה), שום דבר לא נמחק מאפליקציית הבית, כך שחדרים ואוטומציות נשארים בטוחים. ביומן כתוב מה לתקן.
- **מצב שדולג שומר על המקום שלו.** מצב בלי שם כבר לא מזיז את המצבים שאחריו, ולכן האוטומציות שלהם ממשיכות לבחור באותו מצב.
- **"אין תגובה" באפליקציית הבית כשאי אפשר להגיע למקלט.** במקום מצב ישן מוצג "אין תגובה", ונכתבת אזהרה אחת ביומן (ושורה אחת כשהמקלט חוזר).
- **מצבים שהוסרו נעלמים גם מהקבוצות שלך.** מצב שמחקת מקבוצה משלך מוסר עכשיו מאפליקציית הבית, לא רק בקבוצות המוכנות.
- רשומה ריקה (`null`) ב-`groups` כבר לא עוצרת את Homebridge כשהקבוצות המוכנות פעילות.


## 1.9.4

- 🛡️ **A broken group in the config can't stop Homebridge any more** – a group without a name (for example after editing the config by hand) used to crash at every start. Now the plugin skips it, writes a clear warning to the log (`Group #2 has no name - skipped`), and carries on with everything else. The same goes for a duplicate group name and for modes without a name.
- 🛡️ **קבוצה שבורה בקונפיג כבר לא עוצרת את Homebridge** – קבוצה בלי שם (למשל אחרי עריכה ידנית של הקונפיג) הייתה גורמת לקריסה בכל הפעלה. עכשיו הפלאגין מדלג עליה, כותב ביומן אזהרה ברורה (`Group #2 has no name - skipped`) וממשיך עם כל השאר. כך גם לגבי שם קבוצה כפול ומצבים בלי שם.

## 1.9.3

- 🔍 **Faster, clearer input scan** – the Telnet input scan now finishes right away instead of waiting for a timeout, and the log always says what it found, for example `Input scan: the receiver reports 9 input(s), 0 new.` On the AVR-X2400H all the receiver's inputs are already in the built-in list, so "0 new" is normal.
- 🔍 **סריקת קלטים מהירה וברורה יותר** – סריקת הקלטים דרך Telnet מסתיימת מיד במקום לחכות לזמן קצוב, וביומן תמיד כתוב מה נמצא, למשל `Input scan: the receiver reports 9 input(s), 0 new.` ב-AVR-X2400H כל הקלטים של המקלט כבר ברשימה המובנית, ולכן "0 new" הוא תקין.

## 1.9.2

- 🔍 **Input scan works even when the receiver's web page says 403** – if the receiver refuses the web request (HTTP 403 or 301), the plugin now asks for the inputs over Telnet, the same connection it already uses for everything else. Nothing changes in your existing switches; new inputs (Phono, Bluetooth, USB...) are only added at the end.
- 🔍 **סריקת הקלטים עובדת גם כשדף האינטרנט של המקלט עונה 403** – אם המקלט מסרב לבקשת האינטרנט (HTTP 403 או 301), הפלאגין שואל עכשיו על הקלטים דרך Telnet, אותו חיבור שהוא כבר משתמש בו לכל השאר. המתגים הקיימים שלך לא משתנים; קלטים חדשים (Phono, Bluetooth, USB...) רק מתווספים בסוף.

## 1.9.1

- 🛡️ **Safer settings and a receiver that can't freeze the plugin** – a Telnet port outside 1-65535 no longer stops Homebridge (the settings now only accept 1-65535, and a bad value falls back to 23 with a warning). If the receiver cuts off an answer in the middle, or can't be found at startup, the plugin no longer waits forever: the switches are created anyway and it keeps searching or reconnecting in the background.
- 🔊 **Volume lamp now always has a limit** – "all lights to 100%" in Home used to mean full volume. The volume lamp is now capped at **50** by default (the "Maximum volume" setting, 1-98, still lets you choose your own; an existing limit is kept).
- 🛡️ **הגדרות בטוחות יותר ומקלט שלא יכול להקפיא את הפלאגין** – פורט Telnet מחוץ לטווח 1-65535 כבר לא עוצר את Homebridge (ההגדרות מקבלות רק 1-65535, וערך שגוי חוזר ל-23 עם אזהרה). אם המקלט קוטע תשובה באמצע, או שאי אפשר למצוא אותו בעלייה, הפלאגין כבר לא מחכה לנצח: המתגים נוצרים בכל זאת והוא ממשיך לחפש או להתחבר מחדש ברקע.
- 🔊 **למנורת העוצמה יש עכשיו תמיד מגבלה** – "כל האורות ל-100%" ב-Home היה אומר עוצמה מלאה. מנורת העוצמה מוגבלת עכשיו כברירת מחדל ל-**50** (ההגדרה "Maximum volume", 1-98, עדיין מאפשרת לבחור ערך משלך; מגבלה קיימת נשמרת).

## 1.9.0

- 🔘 **Choose what to add, with switches** – the settings screen now starts with a list of all the inputs and HEOS favorite stations the plugin found, each with an on/off switch like on the iPhone. Switch off what you don't want in Apple Home, press Save and restart Homebridge. Switched-off items keep their place, so nothing else moves and your automations keep working. The list fills in once the plugin has run (after adding favorites in the HEOS app, restart Homebridge).
- 🔘 **בוחרים מה להוסיף, עם מתגים** – מסך ההגדרות נפתח עכשיו ברשימה של כל הקלטים ותחנות המועדפים של HEOS שהפלאגין מצא, ולכל אחד מתג הפעלה וכיבוי כמו באייפון. מכבים מה שלא רוצים ב-Apple Home, לוחצים Save ומפעילים מחדש את Homebridge. פריט שכובה שומר על מקומו, כך ששום דבר אחר לא זז והאוטומציות ממשיכות לעבוד. הרשימה מתמלאת אחרי שהפלאגין רץ (אחרי הוספת מועדפים באפליקציית HEOS, הפעל מחדש את Homebridge).

## 1.8.0

- 🎛️ **Ready-made sound mode groups with a settings screen** – new section "Ready-made sound mode groups": a switch for each group (**DENON MOVIE, MUSIC, GAME, PURE**), a switch for every sound mode inside it, a field to rename each one, and a name prefix (default `DENON`). The groups and their order are the same as the ones built by hand, so each mode keeps its fixed place and your automations are not affected when you turn modes off or rename them. If one of your own groups has the same name, yours is used and the ready-made one is skipped. The old `useTemplates` option still works.
- 🎛️ **קבוצות צליל מוכנות עם מסך הגדרות** – אזור חדש "Ready-made sound mode groups": מתג לכל קבוצה (**DENON MOVIE, MUSIC, GAME, PURE**), מתג לכל מצב צליל בתוכה, שדה לשינוי שם לכל אחד, וקידומת שם (ברירת מחדל `DENON`). הקבוצות והסדר זהים לאלה שנבנו ידנית, ולכל מצב יש מקום קבוע, כך שכיבוי מצבים או שינוי שמות לא פוגעים באוטומציות. אם לאחת הקבוצות שהגדרת בעצמך יש אותו שם, הקבוצה שלך נשארת והמוכנה מדלגת. האפשרות הישנה `useTemplates` ממשיכה לעבוד.

## 1.7.1

- 🛠️ **Input scan now works on the AVR-X2400H** – the receiver answered the scan with a redirect (HTTP 301), so the input list could not be read. The plugin now asks on port 8080 first, follows redirects, and says clearly in the log what it tried if the scan still fails. Nothing changes in your existing switches.
- 🛠️ **סריקת הקלטים עובדת עכשיו ב-AVR-X2400H** – המקלט ענה לסריקה בהפניה (HTTP 301), ולכן אי אפשר היה לקרוא את רשימת הקלטים. הפלאגין פונה עכשיו קודם לפורט 8080, עוקב אחרי הפניות, וברישום אומר בבירור מה ניסה אם הסריקה עדיין נכשלת. המתגים הקיימים שלך לא משתנים.

## 1.7.0

- 🎛️ **Ready-made sound mode groups** – if you haven't set up any groups, the plugin now adds four ready-made ones by itself: **DENON MOVIE, DENON MUSIC, DENON GAME and DENON PURE**, with the modes confirmed to work on the AVR-X2400H. The receiver can't list the modes it supports, so these are built-in templates. If you already have groups, nothing changes. Turn off with `"useTemplates": false`.
- 🎛️ **קבוצות צליל מוכנות** – אם לא הגדרת קבוצות, הפלאגין מוסיף לבד ארבע קבוצות מוכנות: **DENON MOVIE, DENON MUSIC, DENON GAME ו-DENON PURE**, עם מצבי הצליל שאושרו כעובדים ב-AVR-X2400H. המקלט לא יודע למסור רשימה של המצבים שהוא תומך בהם, ולכן אלה תבניות מובנות. אם כבר הגדרת קבוצות, שום דבר לא משתנה. לכיבוי: `"useTemplates": false`.

## 1.6.1

- 🛠️ **"Receiver IP" is now really optional** – in 1.6.0 the settings screen still marked the IP as required, so it could not be left empty for auto-discovery. Now you can leave it empty and the plugin finds the receiver itself. Nothing changes if you already have an IP set.
- 🛠️ **"Receiver IP" הוא עכשיו באמת אופציונלי** – ב-1.6.0 מסך ההגדרות עדיין סימן את ה-IP כשדה חובה, ולכן אי אפשר היה להשאיר אותו ריק לחיפוש אוטומטי. עכשיו אפשר להשאיר אותו ריק והפלאגין ימצא את המקלט לבד. אם כבר הגדרת IP, שום דבר לא משתנה.

## 1.6.0

- 🔍 **The plugin finds things by itself** – leave "Receiver IP" empty and the plugin searches your network for a Denon receiver. It also scans the receiver for its inputs and adds the new ones (Phono, Bluetooth, USB and so on) to the end of the input list, and it reads your **HEOS favorite stations** into a new "Denon Stations" tile with one button per station (it wakes the receiver if needed). Whatever can't be scanned stays manual, as before. Your existing switches, names and automations are not touched – the scan only adds.
- 🏷️ **Name prefix per group** – set `namePrefix` (for example `DENON`) on a group to show it before every switch name in Apple Home. Only the displayed name changes, so automations keep working.
- 🔍 **הפלאגין מוצא דברים לבד** – משאירים את "Receiver IP" ריק והפלאגין מחפש מקלט Denon ברשת. הוא גם סורק את המקלט, מוסיף את הקלטים החדשים (Phono, Bluetooth, USB ועוד) בסוף רשימת הקלטים, וקורא את **תחנות המועדפים של HEOS** לאריח חדש "Denon Stations" עם כפתור לכל תחנה (ומעיר את המקלט אם צריך). מה שאי אפשר לסרוק נשאר ידני, כמו קודם. המתגים, השמות והאוטומציות הקיימים לא משתנים – הסריקה רק מוסיפה.
- 🏷️ **קידומת שם לכל קבוצה** – מגדירים `namePrefix` (למשל `DENON`) בקבוצה, והוא יופיע לפני כל שם מתג ב-Apple Home. משתנה רק השם המוצג, כך שהאוטומציות ממשיכות לעבוד.

## 1.4.12

- 🎨 **A nicer community banner in the settings screen** – the links at the top of the settings are now colorful buttons instead of plain text, led by a big **Follow the WhatsApp channel** button, with the WhatsApp community, Facebook group and page, and Telegram below it. Nothing changes in how the plugin works.
- 🎨 **באנר קהילה יפה יותר במסך ההגדרות** – הקישורים בראש ההגדרות הם עכשיו כפתורים צבעוניים במקום טקסט רגיל, ובראשם כפתור גדול **עקבו אחרי ערוץ הוואטסאפ**, ומתחתיו הקהילה בוואטסאפ, הקבוצה והדף בפייסבוק והטלגרם. בפעולת הפלאגין לא השתנה כלום.

## 1.4.11

- 📢 **A new look for the community links** – a fresh banner at the top of the settings screen and in the guide, led by the **Apple Home Israel WhatsApp channel** (new plugins and updates are posted there first), plus the WhatsApp community, the Facebook group and page, and Telegram. Nothing changes in how the plugin works.
- 📢 **עיצוב חדש לקישורי הקהילה** – באנר חדש בראש מסך ההגדרות ובמדריך, ובמרכזו **ערוץ הוואטסאפ של בית חכם – Apple Home Israel** (פלאגינים חדשים ועדכונים מתפרסמים שם קודם), ולצידו הקהילה בוואטסאפ, הקבוצה והדף בפייסבוק והטלגרם. בפעולת הפלאגין לא השתנה כלום.

## 1.4.10

- 📰 **What's new, right in the settings screen** – after every update, the settings screen shows a "What's new" section at the bottom with the latest changes in English and Hebrew. The release notes in Homebridge UI now also carry the links to the Apple Home Israel WhatsApp community and channel. Nothing changes in how the plugin works.
- 📰 **מה חדש – ישר במסך ההגדרות** – אחרי כל עדכון מופיע בתחתית מסך ההגדרות קטע "מה חדש" עם השינויים האחרונים, באנגלית ובעברית. גם הערות העדכון ב‑Homebridge UI כוללות עכשיו את הקישורים לקהילה ולערוץ של בית חכם – Apple Home Israel בוואטסאפ. בפעולת הפלאגין לא השתנה כלום.

## 1.4.9

- 💬 **Join the Apple Home Israel community on WhatsApp** – links to the WhatsApp community and channel now appear at the top of the settings screen and in the guide. Get help with setup, ask questions and be the first to hear about new plugins and updates. Nothing changes in how the plugin works.
- 💬 **הצטרפו לקהילת בית חכם – Apple Home Israel בוואטסאפ** – קישורים לקהילה ולערוץ בוואטסאפ מופיעים עכשיו בראש מסך ההגדרות ובמדריך. מקבלים עזרה בהתקנה, שואלים שאלות ושומעים ראשונים על פלאגינים חדשים ועדכונים. בפעולת הפלאגין לא השתנה כלום.

## 1.4.8

- ✅ **Node.js 26 support** – the plugin is now marked compatible with Node 26 in Homebridge UI. No code changes.
- ✅ **תמיכה ב‑Node.js 26** – הפלאגין מסומן עכשיו כתואם ל‑Node 26 ב‑Homebridge UI. אין שינוי בקוד, והעדכון בטוח לחלוטין.

## 1.4.7

- New versions are published to npm straight from GitHub (verified, with provenance). Nothing changes in the plugin itself.
- גרסאות חדשות מתפרסמות ל‑npm ישירות מ‑GitHub (מאומת, עם מקור מוצהר). בפלאגין עצמו לא השתנה כלום.

