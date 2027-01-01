<p align="center"><img src="icon-512.png" width="120" alt=""></p>

<p align="center"><img src="Icon.svg" width="96" alt="Denon sound modes"></p>


# Denon Controls (homebridge-denon-soundmode)

[![certified-by-homebridge](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/homebridge/plugins/latest/assets/badges/@orenasher/homebridge-denon-soundmode.json&style=flat&logo=homebridge&logoColor=white&label=)](https://github.com/homebridge/plugins/wiki/Certified-by-Homebridge)
[![Donate](https://img.shields.io/badge/Donate-PayPal-blue?logo=paypal)](https://paypal.me/orenasher)

Homebridge plugin that exposes the sound modes (surround modes) of a Denon AVR as HomeKit switches, with status feedback. Modes are grouped into one accessory (tile) per group.

<!-- community-links:start -->
<div align="center">

<a href="https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M"><img alt="Follow the WhatsApp channel" src="https://img.shields.io/badge/Follow%20the%20WhatsApp%20channel-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="64"></a>

<h3>Apple Home Israel · בית חכם</h3>

<b>New plugins, updates and smart-home tips – first on the WhatsApp channel</b><br>
<b>פלאגינים חדשים, עדכונים וטיפים לבית החכם – קודם כל בערוץ הוואטסאפ</b>

<a href="https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M"><b>👈 לחצו כאן ועקבו אחרי הערוץ בוואטסאפ 👉</b></a>

<a href="https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5"><img alt="WhatsApp community" src="https://img.shields.io/badge/WhatsApp%20community-128C7E?style=for-the-badge&logo=whatsapp&logoColor=white"></a>
<a href="https://www.facebook.com/share/g/1DbzBW7MWB/"><img alt="Facebook group" src="https://img.shields.io/badge/Facebook%20group-1877F2?style=for-the-badge&logo=facebook&logoColor=white"></a>
<a href="https://www.facebook.com/share/18DkzAx47R/"><img alt="Facebook page" src="https://img.shields.io/badge/Facebook%20page-0866FF?style=for-the-badge&logo=facebook&logoColor=white"></a>
<a href="https://t.me/homekitisrael"><img alt="Telegram" src="https://img.shields.io/badge/Telegram-229ED9?style=for-the-badge&logo=telegram&logoColor=white"></a>
<a href="https://www.instagram.com/homekitisrael"><img alt="Instagram" src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white"></a>
<a href="https://www.tiktok.com/@homekitisrael"><img alt="TikTok" src="https://img.shields.io/badge/TikTok-000000?style=for-the-badge&logo=tiktok&logoColor=white"></a>

</div>
<!-- community-links:end -->

## 📖 How to use the plugin (step by step)

1. **Install and restart.** In Homebridge UI open **Plugins**, search `homebridge-denon-soundmode`, install it, then open its **Settings** and restart Homebridge.
2. **Connect the receiver.** Leave **host** empty to let the plugin find the Denon on your network, or type its IP address. Keep **port** 23.
3. **Press "Scan the receiver now".** The plugin lists every input and HEOS favorite it found. Use the on/off switches to choose what appears in Apple Home. New items are marked **NEW**.
4. **Turn on the ready-made sound groups.** Under **Ready-made groups** switch on **DENON MOVIE / MUSIC / GAME / PURE**, then switch on only the modes you want.
5. **Rename and fine-tune.** Tap a name (or its ✎ pencil) to rename it. Switch on the **Volume dimmer** if you want a lamp tile for volume (arrow ▾ for its name and maximum volume). Tap the **▾** arrow under a mode to set the volume when it is selected, the command, the status regex or "Button without status". An empty field means the default.
6. **Save and restart Homebridge.** Add the new tiles to Apple Home if they do not appear by themselves.
7. **Use them.** Tap a switch to change the sound mode. Use the volume lamp for volume and mute, the amp tile for power and inputs, and build automations from any switch.
8. **Later:** press **Scan the receiver now** again to pick up new inputs and stations, and check **Sound modes the receiver reported** to add modes you used on the remote.

**Good to know:** renaming a *mode* never breaks automations. Renaming a *group* creates a new tile. Already have your own groups? Press **Use switches instead of my own groups** once. Manual groups live under **Advanced**.

📢 Questions, tips and updates: the WhatsApp channel https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M Also on [Instagram](https://www.instagram.com/homekitisrael) and [TikTok](https://www.tiktok.com/@homekitisrael).

## 📖 איך משתמשים בפלאגין (צעד אחר צעד)

1. **מתקינים ומפעילים מחדש.** ב-Homebridge UI נכנסים ל-**Plugins**, מחפשים `homebridge-denon-soundmode`, מתקינים, פותחים את **Settings** ומפעילים מחדש את Homebridge.
2. **מחברים את המקלט.** משאירים **host** ריק כדי שהפלאגין ימצא את ה-Denon ברשת, או מקלידים את כתובת ה-IP. משאירים **port** 23.
3. **לוחצים "Scan the receiver now".** הפלאגין מציג כל קלט וכל מועדף HEOS שמצא. עם המתגים בוחרים מה יופיע ב-Apple Home. פריטים חדשים מסומנים **NEW**.
4. **מפעילים את קבוצות הצליל המוכנות.** תחת **Ready-made groups** מדליקים את **DENON MOVIE / MUSIC / GAME / PURE**, ואז מדליקים רק את המצבים שרוצים.
5. **משנים שם ומכווננים.** לוחצים על שם (או על העיפרון ✎) כדי לשנות אותו. מדליקים את **Volume dimmer** אם רוצים אריח מנורה לעוצמה (חץ ▾ לשם ולעוצמה מרבית). לוחצים על החץ **▾** מתחת למצב כדי לקבוע עוצמה כשהמצב נבחר, פקודה, Status regex או "Button without status". שדה ריק משאיר את ברירת המחדל.
6. **שומרים ומפעילים מחדש.** אם האריחים החדשים לא מופיעים לבד, מוסיפים אותם ב-Apple Home.
7. **משתמשים.** לוחצים על מתג כדי להחליף מצב צליל. מנורת העוצמה שולטת בווליום ובהשתקה, אריח המגבר בהדלקה ובקלטים, ואפשר לבנות אוטומציות מכל מתג.
8. **אחר כך:** לוחצים שוב **Scan the receiver now** כדי לקלוט קלטים ותחנות חדשים, ובודקים את **Sound modes the receiver reported** כדי להוסיף מצבים ששימשו מהשלט.

**טוב לדעת:** שינוי שם של *מצב* לא שובר אוטומציות. שינוי שם של *קבוצה* יוצר אריח חדש. יש לך קבוצות משלך? לוחצים פעם אחת **Use switches instead of my own groups**. קבוצות ידניות נמצאות תחת **Advanced**.

📢 שאלות, טיפים ועדכונים: ערוץ הוואטסאפ https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M עקבו גם ב[אינסטגרם](https://www.instagram.com/homekitisrael) וב[טיקטוק](https://www.tiktok.com/@homekitisrael).

## Settings language (1.21.0)

Open the plugin settings and use the 🌐 language selector at the top: English (default), Hebrew, Arabic, French, German, Spanish, Portuguese, Russian, Ukrainian, Greek, Georgian, Hindi, Chinese, Japanese. It is saved with your settings. Since 1.22.0 the connection fields, the amp, the scan switches and the additional receivers are translated too; only the "Advanced: your own groups" form at the bottom stays in English.

## Extras (1.19.0)

All off by default. In the settings open **Extras** and switch on what you want (arrow ▾ for the options).

- **Bass, treble, subwoofer:** lamp tiles, 50% = flat (0 dB). Bass and treble turn the receiver's tone control on when you change them.
- **Sleep timer:** switches for 30, 60 and 90 minutes (change the list in the arrow panel). Turning a switch off cancels the timer.
- **HEOS playback:** switches for Play / Pause, Next and Previous, and a Now playing switch (the song is also written to the log; Home has no official place to show a title).
- **Home remote:** the arrow keys, OK, back and menu of the remote in Apple Home move through the receiver's menu on the TV.

## שפת מסך ההגדרות (1.21.0)

פתחו את הגדרות הפלאגין ובחרו שפה בבורר 🌐 שבראש המסך: אנגלית (ברירת מחדל), עברית, ערבית, צרפתית, גרמנית, ספרדית, פורטוגזית, רוסית, אוקראינית, יוונית, גאורגית, הינדי, סינית ויפנית. הבחירה נשמרת עם ההגדרות. מגרסה 1.22.0 גם שדות החיבור, המגבר, מתגי הסריקה והמקלטים הנוספים מתורגמים; רק הטופס "מתקדם: קבוצות משלך" בתחתית נשאר באנגלית.

## תוספות (1.19.0)

הכול כבוי כברירת מחדל. בהגדרות פותחים **Extras** ומדליקים מה שרוצים (חץ ▾ לאפשרויות).

- **בס, טרבל, סאבוופר:** אריחי מנורה, 50% = ישר (0 dB). שינוי בס או טרבל מדליק את בקרת הטון של המקלט.
- **טיימר שינה:** מתגים ל-30, 60 ו-90 דקות (משנים את הרשימה בחץ). כיבוי מתג מבטל את הטיימר.
- **ניגון HEOS:** מתגי הפעלה / השהיה, הבא והקודם, ומתג מה מתנגן עכשיו (השיר נרשם גם ביומן; ב-Home אין מקום רשמי להצגת שם).
- **שלט ב-Home:** החצים, OK, חזרה ותפריט של השלט ב-Apple Home מנווטים בתפריט המקלט על הטלוויזיה.

## More receivers and other models (1.18.0)

- **Additional receivers:** in the settings open **Additional receivers**, add a **name** (unique, used as the prefix of every tile) and the receiver's **IP**. Each extra receiver gets its own sound mode groups, volume dimmer, amp tile, input switches and stations. Restart Homebridge after adding one. Your first receiver and its automations are not touched.
- **Test connection:** the button in the settings shows what the receiver answers (Telnet and HEOS, including model and firmware).
- **Other models:** Marantz and other Denon receivers use the same Telnet commands. The group **DENON ATMOS AURO** (Dolby Atmos, Auro-3D, Auro-2D Surround) is off by default; switch it on and correct a command in the ▾ panel if your model differs.

## עוד מקלטים ודגמים אחרים (1.18.0)

- **מקלטים נוספים:** בהגדרות פותחים **Additional receivers**, מוסיפים **שם** (ייחודי, משמש קידומת לכל האריחים) ו**כתובת IP** של המקלט. כל מקלט נוסף מקבל קבוצות צליל, דימר עוצמה, אריח מגבר, מתגי קלט ותחנות משלו. מפעילים מחדש את Homebridge אחרי ההוספה. המקלט הראשון והאוטומציות שלו לא משתנים.
- **בדוק חיבור:** הכפתור בהגדרות מראה מה המקלט עונה (Telnet ו-HEOS, כולל דגם וקושחה).
- **דגמים אחרים:** מקלטי Marantz ודגמי Denon אחרים משתמשים באותן פקודות Telnet. הקבוצה **DENON ATMOS AURO** (Dolby Atmos, Auro-3D, Auro-2D Surround) כבויה כברירת מחדל; מדליקים אותה ומתקנים פקודה בחץ ▾ אם הדגם שלך שונה.

## Tested hardware

**Developed and tested only on a Denon AVR-X2400H.** Other Denon or Marantz receivers may report different mode names or use different commands, and are untested. Reports for other models are welcome.

## How it works

The plugin keeps a single Telnet connection (port 23) to the receiver, polls the current mode with `MS?`, and sets a mode with `MS<command>`. It does not use the HTTP API, which returns 403 or empty answers on some models.

## Known limits

- The status name reported by the receiver can differ from the command name. Example on the X2400H: the command `DOLBY DIGITAL` is reported as `DOLBY SURROUND`, and `DTS SURROUND` with a PCM source is reported as `NEURAL:X`. Use the optional `match` regex for these cases.
- Confirmed on the X2400H: `STEREO`, `PURE DIRECT`, `DOLBY DIGITAL`, `DTS SURROUND`. Other mode names were observed in receiver status reports but their commands were not all verified.
- `AURO3D`, `AURO2DSURR` and `ALL ZONE STEREO` did not respond on the X2400H.
- Toggling a whole group tile in the Home app is ignored on purpose, so the receiver does not get all modes at once. Pick a single switch instead.
- Denon limits simultaneous Telnet connections. If another integration holds them, this plugin may not connect.

## Config

Use the settings screen in Homebridge UI, or edit config.json. Each mode has `name`, `command` (the text after `MS`), and optionally `match` (a regex for the reported status) and `stateless` (a button with no status).

## License

MIT

## Groups, All Zone Stereo and Auto (1.1.0)

- Set `"allZoneStereo": true` on a group to add an All Zone Stereo switch (`MNZST ON` / `MNZST OFF`). While it is on, the receiver reports `ALL ZONE STEREO` instead of the underlying mode, and choosing any other mode switches it off first.
- A mode without `command` is status-only: its switch follows the receiver, but pressing it does nothing. Example: `DTS Virtual:X` on the X2400H is reported as `VIRTUAL:X`, but no command that selects it was found.
- `Auto` (`MSAUTO`) works, but the receiver then reports the mode it chose (for example `STEREO`), so it is a button without status.

## Auto-discovery, inputs and stations (1.6.0)

- **Receiver search:** leave `host` empty and the plugin looks for a Denon receiver on your network (SSDP). If several are found it uses the first and logs all of them; set `host` to choose another one. The last receiver found is remembered.
- **Inputs:** the plugin reads the receiver's input list and adds any new input to the end of the Television inputs and the "Denon Inputs" switches. Existing inputs never move, so automations keep working. Turn off with `"scanInputs": false`.
- **Stations:** the plugin reads your HEOS favorites and creates a "Denon Stations" tile (name: `amp.stationsGroupName`), one button per favorite. Pressing one wakes the receiver if needed and plays that favorite. The buttons follow the favorites' order in the HEOS app, so reordering favorites changes what each button plays. Turn off with `"scanStations": false`.
- Anything that can't be scanned (sound modes, groups, volume limit) stays in the config. If a scan fails, the plugin logs a warning and keeps the built-in list or the last known one.
- **Ready-made sound mode groups (settings screen):** the receiver can't list the sound modes it supports, so the plugin ships ready-made groups - **DENON MOVIE, MUSIC, GAME, PURE** - with modes confirmed on the X2400H. In the settings ("Ready-made sound mode groups") you can switch each group on or off, switch each mode on or off, rename groups and modes, and set the name prefix (default `DENON`). Every mode keeps a fixed place, so turning one off or renaming it never moves the other switches and automations keep working. If a ready-made group has the same name as one of your own groups, yours is used. With no groups of your own they are added automatically; turn off with the "Add ready-made sound mode groups" checkbox. Renaming a *group* creates a new tile (the name is its identity). The groups and modes are now switches (like on an iPhone), and you tap a name to rename it. If your own groups are the same as the ready-made ones, the button **Use switches instead of my own groups** replaces them safely: the tiles and automations stay as they are. Anything that differs stays your own group. Under each mode you can set a **volume when selected**: the plugin sets that volume right after it switches to the mode (only when the amp is on, and never above the maximum volume). Your own groups (Name, Command, Status regex) are now in a collapsed **Advanced** section. Next to each mode there is an arrow (▾) that opens its own settings: volume, command, status regex and "button without status".
- **Choose what to add (settings screen):** at the top of the settings there is now a list of every input and every HEOS favorite the plugin found, each with an on/off switch like on the iPhone. Switch off what you don't want in Apple Home, press Save and restart Homebridge. Switched-off items keep their place, so nothing else moves and automations keep working. The list of found items is filled when the plugin has run once (restart Homebridge after adding favorites in the HEOS app).
- **Scan now (settings screen):** the button **Scan the receiver now** asks the receiver for every input and HEOS favorite and shows them in the lists above it. New ones are marked **NEW**. Use the switches to choose what to add, press **Save** and restart Homebridge.
- **Sound modes the receiver reported (settings screen):** the receiver cannot list its sound modes, but it tells the plugin every time the mode changes (remote, Denon app, Home). The plugin remembers them, and the settings screen lists the ones that are in no group, marked **NEW**. Switch one on to add it to an extra group (`DENON OTHER`), press **Save** and restart Homebridge. Each added mode keeps a fixed place, so removing one never moves the others. The switch sends the same name the receiver reported.
- **Safety limits:** the Telnet port accepts 1-65535 only and the volume lamp is capped (default 50, setting "Maximum volume" 1-98), so a scene that sets all lights to 100% can't blast full volume. If the receiver can't be reached the switches are still created and the plugin keeps trying in the background.
- **Input scan fallback:** if the receiver's web page refuses the request (HTTP 403), the plugin reads the input list over Telnet instead.
- **Name prefix:** `namePrefix` on a group (for example `"DENON"`) is shown before each switch name in Apple Home. Only the displayed name changes.

## חיפוש אוטומטי, קלטים ותחנות (1.6.0)

- **חיפוש מקלט:** משאירים את `host` ריק והפלאגין מחפש מקלט Denon ברשת (SSDP). אם נמצאו כמה, הוא משתמש בראשון ורושם את כולם ביומן; אפשר להגדיר `host` כדי לבחור אחר. המקלט האחרון שנמצא נשמר.
- **קלטים:** הפלאגין קורא את רשימת הקלטים של המקלט ומוסיף כל קלט חדש בסוף קלטי הטלוויזיה ומתגי "Denon Inputs". קלטים קיימים לא זזים, כך שהאוטומציות ממשיכות לעבוד. לכיבוי: `"scanInputs": false`.
- **תחנות:** הפלאגין קורא את המועדפים של HEOS ויוצר אריח "Denon Stations" (השם: `amp.stationsGroupName`) עם כפתור לכל מועדף. לחיצה מעירה את המקלט אם צריך ומפעילה את התחנה. הכפתורים עוקבים אחרי סדר המועדפים באפליקציית HEOS, ולכן שינוי סדר המועדפים משנה מה כל כפתור מפעיל. לכיבוי: `"scanStations": false`.
- מה שאי אפשר לסרוק (מצבי צליל, קבוצות, הגבלת עוצמה) נשאר בקונפיג. אם סריקה נכשלת, הפלאגין רושם אזהרה ומשתמש ברשימה המובנית או באחרונה שנודעה.
- **קבוצות צליל מוכנות (במסך ההגדרות):** המקלט לא מוסר רשימה של מצבי הצליל שהוא תומך בהם, ולכן הפלאגין מגיע עם קבוצות מוכנות - **DENON MOVIE, MUSIC, GAME, PURE** - עם מצבים שאושרו ב-X2400H. בהגדרות ("Ready-made sound mode groups") אפשר להפעיל או לכבות כל קבוצה, להפעיל או לכבות כל מצב, לשנות שמות של קבוצות ושל מצבים, ולקבוע קידומת שם (ברירת מחדל `DENON`). לכל מצב יש מקום קבוע, ולכן כיבוי או שינוי שם לא מזיזים את שאר המתגים והאוטומציות ממשיכות לעבוד. אם לקבוצה מוכנה יש אותו שם כמו קבוצה שהגדרת בעצמך, הקבוצה שלך היא זו שנשארת. כשאין קבוצות משלך הן נוספות אוטומטית; לכיבוי: תיבת הסימון "Add ready-made sound mode groups". שינוי שם של *קבוצה* יוצר אריח חדש (השם הוא הזהות שלו). הקבוצות והמצבים הם עכשיו מתגים (כמו באייפון), ולחיצה על שם משנה אותו. אם הקבוצות שהגדרת בעצמך זהות לקבוצות המוכנות, הכפתור **עבור למתגים במקום הקבוצות שלי** מחליף אותן בבטחה: האריחים והאוטומציות נשארים כמו שהם. מה שלא זהה נשאר כקבוצה שלך. מתחת לכל מצב אפשר לקבוע **עוצמה כשהמצב נבחר**: הפלאגין מכוון את העוצמה הזאת מיד אחרי המעבר למצב (רק כשהמגבר דלוק, ואף פעם לא מעל העוצמה המרבית). הקבוצות שהגדרת בעצמך (Name, Command, Status regex) נמצאות עכשיו בחלק **Advanced** סגור. ליד כל מצב יש חץ (▾) שפותח את ההגדרות שלו: עוצמה, פקודה, ביטוי סטטוס ו"כפתור בלי סטטוס".
- **בחירה מה להוסיף (במסך ההגדרות):** בראש ההגדרות יש עכשיו רשימה של כל קלט וכל מועדף HEOS שהפלאגין מצא, ולכל אחד מתג הפעלה וכיבוי כמו באייפון. מכבים מה שלא רוצים ב-Apple Home, לוחצים Save ומפעילים מחדש את Homebridge. פריט שכובה שומר על מקומו, כך ששום דבר אחר לא זז והאוטומציות ממשיכות לעבוד. הרשימה מתמלאת אחרי שהפלאגין רץ פעם אחת (הפעל מחדש את Homebridge אחרי הוספת מועדפים באפליקציית HEOS).
- **סריקה עכשיו (במסך ההגדרות):** הכפתור **סרוק את המקלט עכשיו** שואל את המקלט אילו קלטים ותחנות HEOS יש לו ומציג אותם ברשימות. החדשים מסומנים **NEW**. בוחרים עם המתגים מה להוסיף, לוחצים **Save** ומפעילים מחדש את Homebridge.
- **מצבי צליל שהמקלט דיווח עליהם (במסך ההגדרות):** המקלט לא יכול למסור רשימה של מצבי הצליל שלו, אבל הוא מודיע לפלאגין בכל פעם שהמצב משתנה (שלט, אפליקציית Denon, הבית). הפלאגין זוכר אותם, ובמסך ההגדרות מופיעים המצבים שלא נמצאים באף קבוצה, עם סימון **NEW**. מדליקים מתג כדי להוסיף מצב לקבוצה נוספת (`DENON OTHER`), לוחצים **Save** ומפעילים מחדש את Homebridge. לכל מצב שנוסף יש מקום קבוע, ולכן הסרה של מצב לא מזיזה את האחרים. המתג שולח את אותו שם שהמקלט דיווח.
- **מגבלות בטיחות:** פורט Telnet מקבל רק 1-65535 ומנורת העוצמה מוגבלת (ברירת מחדל 50, ההגדרה "Maximum volume" 1-98), כך שסצנה שמכוונת את כל האורות ל-100% לא תפעיל עוצמה מלאה. אם אי אפשר להגיע למקלט, המתגים נוצרים בכל זאת והפלאגין ממשיך לנסות ברקע.
- **גיבוי לסריקת הקלטים:** אם דף האינטרנט של המקלט מסרב לבקשה (HTTP 403), הפלאגין קורא את רשימת הקלטים דרך Telnet.
- **קידומת שם:** `namePrefix` בקבוצה (למשל `"DENON"`) מופיע לפני כל שם מתג ב-Apple Home. משתנה רק השם המוצג.

## Support

If this plugin saves you time, you can buy me a coffee: [paypal.me/orenasher](https://paypal.me/orenasher). Thank you!

<!-- community-links-footer:start -->
## 📢 Community · קהילה

<div align="center">

<a href="https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M"><img alt="Follow the WhatsApp channel" src="https://img.shields.io/badge/Follow%20the%20WhatsApp%20channel-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="64"></a>

</div>

**English** – Join **Apple Home Israel**, Israel's Apple Home community. The best way to stay in the loop is the **WhatsApp channel**: new plugins, updates and smart-home tips are posted there first.

| | Where | |
|:--:|---|---|
| ![](https://img.shields.io/badge/WhatsApp-25D366?style=flat-square&logo=whatsapp&logoColor=white) | **WhatsApp channel** – news first ⭐ | **[Follow](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)** |
| ![](https://img.shields.io/badge/WhatsApp-128C7E?style=flat-square&logo=whatsapp&logoColor=white) | WhatsApp community – questions and help | [Join](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5) |
| ![](https://img.shields.io/badge/Facebook-1877F2?style=flat-square&logo=facebook&logoColor=white) | Facebook group – Apple HomeKit Israel | [Join](https://www.facebook.com/share/g/1DbzBW7MWB/) |
| ![](https://img.shields.io/badge/Facebook-0866FF?style=flat-square&logo=facebook&logoColor=white) | Facebook page | [Like](https://www.facebook.com/share/18DkzAx47R/) |
| ![](https://img.shields.io/badge/Telegram-229ED9?style=flat-square&logo=telegram&logoColor=white) | Telegram channel | [Join](https://t.me/homekitisrael) |
| ![](https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white) | Instagram | [Follow](https://www.instagram.com/homekitisrael) |
| ![](https://img.shields.io/badge/TikTok-000000?style=flat-square&logo=tiktok&logoColor=white) | TikTok | [Follow](https://www.tiktok.com/@homekitisrael) |

**עברית** – הצטרפו ל‑**בית חכם – Apple Home Israel**, קהילת הבית החכם של אפל בישראל. הדרך הכי טובה להתעדכן היא **ערוץ הוואטסאפ**: פלאגינים חדשים, עדכונים וטיפים מתפרסמים שם קודם.

| | איפה | |
|:--:|---|---|
| ![](https://img.shields.io/badge/WhatsApp-25D366?style=flat-square&logo=whatsapp&logoColor=white) | **ערוץ הוואטסאפ** – החדשות קודם כל ⭐ | **[עקבו](https://whatsapp.com/channel/0029VaLzt1m77qVO7DFHaY2M)** |
| ![](https://img.shields.io/badge/WhatsApp-128C7E?style=flat-square&logo=whatsapp&logoColor=white) | הקהילה בוואטסאפ – שאלות ועזרה | [הצטרפו](https://chat.whatsapp.com/CeHGsakbDbu6c12ygPSpp5) |
| ![](https://img.shields.io/badge/Facebook-1877F2?style=flat-square&logo=facebook&logoColor=white) | הקבוצה בפייסבוק – Apple HomeKit ישראל | [הצטרפו](https://www.facebook.com/share/g/1DbzBW7MWB/) |
| ![](https://img.shields.io/badge/Facebook-0866FF?style=flat-square&logo=facebook&logoColor=white) | הדף בפייסבוק | [לייק](https://www.facebook.com/share/18DkzAx47R/) |
| ![](https://img.shields.io/badge/Telegram-229ED9?style=flat-square&logo=telegram&logoColor=white) | ערוץ הטלגרם | [הצטרפו](https://t.me/homekitisrael) |
| ![](https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white) | אינסטגרם | [עקבו](https://www.instagram.com/homekitisrael) |
| ![](https://img.shields.io/badge/TikTok-000000?style=flat-square&logo=tiktok&logoColor=white) | טיקטוק | [עקבו](https://www.tiktok.com/@homekitisrael) |
<!-- community-links-footer:end -->
