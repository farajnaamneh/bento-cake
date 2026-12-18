# Bento.cake · הצעת Schema למסד הנתונים (PostgreSQL)

**תאריך:** 25.11.2026 · **מבוסס על:** PRD v2, ההחלטות מראיון ה-CTO, RFC v1
**שלב:** תכנון בלבד. אין עדיין קוד Prisma.

## 0. מה בונים בגרסה 1.0

| בגרסה 1.0 (12 טבלאות) | מגיע ב-1.1 או 2 |
| --- | --- |
| `cakes`, `menu_sections` (D-49), `business_settings`, `weekly_hours`, `pickup_times`, `closed_dates`, `customers`, `slot_holds`, `orders`, `payments`, `webhook_events`, `notifications` | `dietary_tags` ו-`cake_dietary_tags` (2) · `faq_items` (1.1) · `questions` (1.1) · `refunds` (1.1) · `login_codes` ו-`customer_sessions` (2) · `admin_users`, שהוחלף בסיסמה מ-`ADMIN_PASSWORD` (D-34) |

**שינויים נוספים בגרסה 1.0:**
- `order_status` בלי `cancel_requested`.
- `notification_type` כולל רק `order_confirmation` ו-`order_ready`.
- `closed_dates`, `weekly_hours`, `pickup_times`, `cakes` ו-`menu_sections` נערכים ידנית, ב-Prisma Studio.
- כשהזמנה מבוטלת ידנית, מעדכנים את `orders.status` ל-`cancelled_refunded` ואת `cancelled_at`. ההחזר עצמו נעשה בממשק של ספק הסליקה.

---

## מקרא

- **PK** = מפתח ראשי. **FK** = מפתח זר, ולידו הטבלה שאליה הוא מצביע.
- **מידע אישי:** **כן** = מידע שמזהה אדם או מספר עליו, וחל עליו חוק הגנת הפרטיות. **אולי** = טקסט חופשי שלקוח עלול לכתוב בו מידע אישי, ולפעמים גם מידע רפואי כמו אלרגיה.
- **סכומי כסף** נשמרים באגורות כמספר שלם (`integer`). כך אין טעויות עיגול.
- **זמנים** נשמרים כ-`timestamptz`, כלומר עם אזור זמן. החישובים נעשים לפי שעון ישראל.
- **מזהים** הם `uuid`, כדי שאי אפשר יהיה לנחש מזהה של הזמנה אחרת מתוך כתובת.

## סוגים קבועים (enum)

| שם | ערכים | איפה |
| --- | --- | --- |
| `order_status` | `in_preparation` בהכנה · `ready` מוכנה לאיסוף · `collected` נאספה · `not_collected` לא נאספה · `cancel_requested` ביקש ביטול · `cancelled_refunded` בוטלה והוחזרה | orders |
| `order_source` | `app` אפליקציה · `whatsapp` · `phone` טלפון | orders |
| `hold_status` | `active` פעילה · `converted` הפכה להזמנה · `expired` פגה · `released` שוחררה | slot_holds |
| `payment_status` | `pending` ממתין · `succeeded` הצליח · `failed` נכשל · `refunded` הוחזר | payments |
| `refund_status` | `pending` · `succeeded` · `failed` | refunds |
| `question_status` | `open` פתוחה · `answered` נענתה | questions |
| `notification_type` | `login_code` · `order_confirmation` · `pickup_reminder` · `order_ready` · `question_answered` · `refund_done` · `owner_new_question` · `owner_question_reminder` | notifications |
| `notification_status` | `scheduled` מתוזמן · `sent` נשלח · `failed` נכשל | notifications |

---

## 1. קטלוג

### `cakes`: העוגות בתפריט

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה העוגה |
| name | text | | | שם העוגה, למשל "עוגת יום הולדת" |
| description | text | | | תיאור קצר |
| size_label | text, יכול להיות ריק | | | גודל להצגה, למשל "קוטר 22 ס״מ" או "30 יחידות". מוצג רק בעמוד העוגה, בסיכום ההזמנה ובעמוד האישור, לא בכרטיסים בתפריט ובדף הבית. **ריק = אין גודל**, ולא מוצג כלום |
| price_agorot | integer | | | המחיר הנוכחי באגורות |
| image_url | text | | | קישור לתמונה של העוגה |
| allergens | text, יכול להיות ריק | | | רשימת האלרגנים. **ריק = לא ידוע**, ואז מוצג "יש לשאול אותנו" |
| extras_note | text, יכול להיות ריק | | | שורה נוספת שמוצגת רק בעמוד העוגה, למשל "תוספות אחרות בתוספת תשלום". **ריק = אין** |
| is_active | boolean | | | האם העוגה מוצגת בתפריט. כך מסתירים עוגה עונתית בלי למחוק אותה |
| sort_order | integer | | | הסדר בתפריט |
| section_id | uuid, יכול להיות ריק | FK → menu_sections | | הקטגוריה בתפריט (D-49). עוגה בקטגוריה אחת לכל היותר. **ריק**, או קטגוריה לא פעילה, = מוצגת בסוף תחת "עוד עוגות". מחיקת קטגוריה מאפסת את העמודה |
| created_at, updated_at | timestamptz | | | מתי נוצרה ומתי עודכנה |

**התפריט של המאפייה** (9 מוצרים) נטען ב-migration של נתונים, `20261218130000_load_bakery_menu`, ולא ב-seed, כי ה-seed יוצר רק שורות חסרות ולא משנה תפריט חי. ה-migration מוסיף רק עוגות וקטגוריות שעוד אין להן מזהה, ומסתיר (`is_active = false`) את 5 עוגות הדמו בלי למחוק אותן, כי הזמנות ישנות מצביעות עליהן. אותן שורות נמצאות ב-`DEMO_CAKES` ב-`apps/api/src/seed/demo-seed.ts`, ובדיקה מוודאת ששניהם זהים.

### `menu_sections`: קטגוריות בתפריט (D-49)

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה הקטגוריה |
| name | text | | | שם להצגה, למשל "ימי הולדת" |
| is_active | boolean | | | האם הקטגוריה מוצגת. קטגוריה בלי עוגות פעילות לא מוצגת בכל מקרה |
| sort_order | integer | | | הסדר בתפריט |
| created_at, updated_at | timestamptz | | | מתי נוצרה ומתי עודכנה |

### `dietary_tags`: תגיות תזונה

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה התגית |
| name | text, ייחודי | | | שם התגית, למשל "ללא גלוטן" או "טבעוני" |

### `cake_dietary_tags`: אילו תגיות יש לכל עוגה

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| cake_id | uuid | PK, FK → cakes | | העוגה |
| tag_id | uuid | PK, FK → dietary_tags | | התגית |

המפתח הראשי מורכב משתי העמודות יחד, כך שאותה תגית לא נוספת פעמיים לאותה עוגה.

### `faq_items`: דף שאלות נפוצות קבוע

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| question | text | | | השאלה |
| answer | text | | | התשובה |
| sort_order | integer | | | הסדר בדף |
| is_published | boolean | | | האם מוצגת באתר |

---

## 2. זמינות: ימים, שעות וקיבולת

### `business_settings`: הגדרות העסק (שורה אחת בלבד)

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | smallint, תמיד 1 | PK | | מבטיח שיש שורת הגדרות אחת |
| business_name | text | | | שם העסק |
| pickup_address | text | | | כתובת האיסוף, שמופיעה באישור ההזמנה |
| owner_phone | text | | **כן** | הטלפון של בעל העסק, להתראות על שאלות חדשות |
| min_prep_hours | integer | | | זמן ההכנה המינימלי בשעות. שעות איסוף קרובות יותר נסגרות |
| cancellation_hours | integer | | | עד כמה שעות לפני האיסוף מותר לבטל עם החזר. היום 24 |
| hold_minutes | integer | | | כמה דקות שעה נשמרת ללקוח בזמן שהוא משלם. **עוד לא נקבע** |
| reminder_hours_before | integer | | | כמה שעות לפני האיסוף נשלחת תזכורת ללקוח |
| question_reminder_hours | integer | | | אחרי כמה שעות בלי תשובה לשאלה בעל העסק מקבל תזכורת. היום 4 |
| timezone | text | | | אזור הזמן, `Asia/Jerusalem` |
| updated_at | timestamptz | | | מתי עודכנו ההגדרות |

### `weekly_hours`: ימי עבודה קבועים

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| day_of_week | smallint (0 ראשון עד 6 שבת) | PK | | היום בשבוע |
| is_open | boolean | | | האם העסק פתוח ביום הזה |

### `pickup_times`: שעות האיסוף

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| start_time | time, ייחודי | | | שעת האיסוף, למשל 16:00 |
| capacity | integer | | | כמה עוגות אפשר להכין לשעה הזו |
| is_active | boolean | | | האם השעה מוצעת ללקוחות |

### `closed_dates`: תאריכים סגורים

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| date | date | PK | | תאריך שבו העסק סגור, למשל חופש או חג |
| reason | text, יכול להיות ריק | | | סיבה, לשימוש של בעל העסק בלבד |
| created_at | timestamptz | | | מתי נסגר |

**איך מחשבים שעה פנויה:** תאריך פתוח (`weekly_hours` ולא ב-`closed_dates`), ושעה שעומדת בזמן ההכנה המינימלי. בנוסף, מספר ההזמנות הפעילות (`orders`) ועוד ההחזקות הפעילות (`slot_holds`) באותו תאריך ושעה קטן מ-`pickup_times.capacity`.

---

## 3. לקוחות וכניסה

### `customers`: לקוחות

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה הלקוח |
| phone | text, ייחודי | | **כן** | מספר הטלפון. זה המזהה של הלקוח, אין סיסמה |
| name | text | | **כן** | שם הלקוח |
| created_at | timestamptz | | | הזמנה או שאלה ראשונה |
| last_login_at | timestamptz, יכול להיות ריק | | | הכניסה האחרונה עם קוד SMS |

### `login_codes`: קודי כניסה ב-SMS

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| phone | text | | **כן** | לאיזה טלפון נשלח הקוד |
| code_hash | text | | | הקוד בצורה מוצפנת חד-כיוונית. **לא שומרים את הקוד עצמו** |
| attempts | smallint | | | כמה ניסיונות שגויים היו. מגביל ניחושים |
| expires_at | timestamptz | | | עד מתי הקוד תקף |
| used_at | timestamptz, יכול להיות ריק | | | מתי השתמשו בו. קוד משמש פעם אחת בלבד |
| created_at | timestamptz | | | מתי נשלח. משמש להגבלת כמות שליחות לכל טלפון |

### `customer_sessions`: כניסות פעילות של לקוחות

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| customer_id | uuid | FK → customers | | הלקוח |
| token_hash | text, ייחודי | | | אסימון הכניסה בצורה מוצפנת חד-כיוונית |
| expires_at | timestamptz | | | עד מתי הכניסה בתוקף |
| created_at | timestamptz | | | מתי נכנס |

### `admin_users`: משתמש הניהול (בעל העסק בלבד)

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| email | text, ייחודי | | **כן** | המייל לכניסה |
| password_hash | text | | | הסיסמה בצורה מוצפנת חד-כיוונית |
| last_login_at | timestamptz, יכול להיות ריק | | | הכניסה האחרונה |
| created_at | timestamptz | | | מתי נוצר |

---

## 4. הזמנות ותשלומים

### `slot_holds`: החזקה זמנית של שעה בזמן תשלום

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה ההחזקה |
| customer_id | uuid | FK → customers | | מי מחזיק |
| cake_id | uuid | FK → cakes | | איזו עוגה |
| pickup_date | date | | | תאריך האיסוף |
| pickup_time_id | uuid | FK → pickup_times | | שעת האיסוף |
| cake_message | varchar(25) | | **אולי** | הברכה, שעוברת להזמנה אחרי התשלום. לרוב כוללת שם |
| customer_note | text, יכול להיות ריק | | **אולי** | ההערה החופשית, שעוברת להזמנה |
| price_agorot | integer | | | המחיר ברגע ההחזקה |
| terms_accepted_at | timestamptz | | | מתי הלקוח אישר את כלל הביטול |
| status | hold_status | | | פעילה, הפכה להזמנה, פגה או שוחררה |
| expires_at | timestamptz | | | מתי ההחזקה פגה |
| created_at | timestamptz | | | מתי נוצרה |

### `orders`: הזמנות

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה פנימי |
| order_number | integer, ייחודי, עולה אוטומטית | | | מספר ההזמנה שהלקוח רואה, למשל #1043 |
| customer_id | uuid | FK → customers | | מי הזמין |
| cake_id | uuid | FK → cakes | | איזו עוגה |
| hold_id | uuid, ייחודי, יכול להיות ריק | FK → slot_holds | | ההחזקה שממנה נוצרה. ריק בהזמנה שבעל העסק הזין ידנית |
| pickup_date | date | | | תאריך האיסוף |
| pickup_time_id | uuid | FK → pickup_times | | שעת האיסוף |
| pickup_time | time | | | עותק של השעה. אם בעל העסק ישנה שעות בהמשך, ההזמנה לא תשתנה |
| cake_message | varchar(25), יכול להיות ריק | | **אולי** | הברכה על העוגה |
| customer_note | text, יכול להיות ריק | | **אולי** | הערה חופשית: צבעים, סגנון. **ייתכן שיכלול מידע רפואי** |
| price_agorot | integer | | | המחיר ששולם. עותק, כדי ששינוי מחיר בתפריט לא ישנה הזמנה קיימת |
| source | order_source | | | מאיפה הגיעה ההזמנה. **נדרש ל-KR1** |
| status | order_status | | | המצב הנוכחי |
| terms_accepted_at | timestamptz, יכול להיות ריק | | | מתי הלקוח אישר את כלל הביטול |
| created_at | timestamptz | | | מתי נוצרה, כלומר מתי התשלום אושר |
| ready_at | timestamptz, יכול להיות ריק | | | מתי סומנה כמוכנה |
| collected_at | timestamptz, יכול להיות ריק | | | מתי נאספה |
| not_collected_at | timestamptz, יכול להיות ריק | | | מתי סומנה "לא נאספה". **נדרש ל-KPI** |
| cancel_requested_at | timestamptz, יכול להיות ריק | | | מתי הלקוח ביקש ביטול |
| cancelled_at | timestamptz, יכול להיות ריק | | | מתי הביטול אושר |

### `payments`: תשלומים

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| hold_id | uuid | FK → slot_holds | | ההחזקה שעליה משלמים |
| order_id | uuid, ייחודי, יכול להיות ריק | FK → orders | | ההזמנה. ריק עד שהתשלום אושר |
| provider | text | | | שם ספק הסליקה |
| provider_payment_id | text, ייחודי | | | המזהה של התשלום אצל הספק. **בלי פרטי אשראי** |
| amount_agorot | integer | | | הסכום |
| currency | char(3) | | | `ILS` |
| status | payment_status | | | מצב התשלום |
| created_at, updated_at | timestamptz | | | מתי נוצר ומתי עודכן |

### `refunds`: החזרים

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| payment_id | uuid | FK → payments | | איזה תשלום מוחזר |
| order_id | uuid | FK → orders | | איזו הזמנה בוטלה |
| amount_agorot | integer | | | סכום ההחזר. בגרסה 1 תמיד מלא |
| provider_refund_id | text, ייחודי, יכול להיות ריק | | | המזהה של ההחזר אצל הספק |
| status | refund_status | | | מצב ההחזר |
| created_at, updated_at | timestamptz | | | מתי נוצר ומתי עודכן |

### `webhook_events`: הודעות שהגיעו מספק הסליקה

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| provider | text | | | איזה ספק שלח |
| provider_event_id | text, ייחודי | | | המזהה של ההודעה אצל הספק. **בזכות הייחודיות, הודעה שמגיעה פעמיים מטופלת פעם אחת** |
| event_type | text | | | סוג ההודעה, למשל "תשלום אושר" |
| payload | jsonb | | **אולי** | תוכן ההודעה המלא. ייתכן שכולל שם או מייל של המשלם |
| received_at | timestamptz | | | מתי הגיעה |
| processed_at | timestamptz, יכול להיות ריק | | | מתי טופלה. ריק = עוד לא טופלה |
| error | text, יכול להיות ריק | | | שגיאה, אם הייתה |

---

## 5. שאלות

### `questions`: שאלות של לקוחות ותשובות של בעל העסק

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| customer_id | uuid | FK → customers | | מי שאל |
| cake_id | uuid, יכול להיות ריק | FK → cakes | | על איזו עוגה. ריק = שאלה כללית |
| body | text | | **אולי** | השאלה. עלולה לכלול מידע רפואי, כמו "הבת שלי אלרגית לאגוזים" |
| status | question_status | | | פתוחה או נענתה |
| answer | text, יכול להיות ריק | | **אולי** | התשובה של בעל העסק |
| asked_at | timestamptz | | | מתי נשאלה. **נדרש ל-KR3** |
| answered_at | timestamptz, יכול להיות ריק | | | מתי נענתה. **נדרש ל-KR3** |
| owner_reminded_at | timestamptz, יכול להיות ריק | | | מתי נשלחה לבעל העסק תזכורת. מונע תזכורת כפולה |

---

## 6. הודעות SMS

### `notifications`: כל ה-SMS, מתוזמנים ושנשלחו

| עמודה | סוג | מפתח | מידע אישי | מה שומרים |
| --- | --- | --- | --- | --- |
| id | uuid | PK | | מזהה |
| type | notification_type | | | סוג ההודעה |
| phone | text | | **כן** | לאיזה מספר |
| customer_id | uuid, יכול להיות ריק | FK → customers | | הלקוח. ריק בהודעות לבעל העסק |
| order_id | uuid, יכול להיות ריק | FK → orders | | ההזמנה שההודעה קשורה אליה |
| question_id | uuid, יכול להיות ריק | FK → questions | | השאלה שההודעה קשורה אליה |
| body | text | | **כן** | תוכן ההודעה. כולל שם, ולפעמים קוד כניסה |
| status | notification_status | | | מתוזמנת, נשלחה או נכשלה |
| scheduled_for | timestamptz | | | מתי לשלוח. תזכורות מתוזמנות מראש |
| sent_at | timestamptz, יכול להיות ריק | | | מתי נשלחה בפועל |
| provider_message_id | text, יכול להיות ריק | | | המזהה אצל ספק ה-SMS |
| error | text, יכול להיות ריק | | | שגיאה, אם הייתה |
| created_at | timestamptz | | | מתי נוצרה |

**ייחודיות:** השילוב של `order_id` ו-`type` ייחודי, כך שאותה תזכורת לא תישלח פעמיים לאותה הזמנה.

---

## 7. סיכום הקשרים

```mermaid
erDiagram
    cakes ||--o{ cake_dietary_tags : "יש לה"
    dietary_tags ||--o{ cake_dietary_tags : "שייכת ל"
    customers ||--o{ slot_holds : "מחזיק"
    customers ||--o{ orders : "מזמין"
    customers ||--o{ questions : "שואל"
    customers ||--o{ customer_sessions : "נכנס"
    cakes ||--o{ slot_holds : ""
    cakes ||--o{ orders : ""
    menu_sections ||--o{ cakes : "מכילה"
    cakes ||--o{ questions : "על העוגה"
    pickup_times ||--o{ slot_holds : ""
    pickup_times ||--o{ orders : ""
    slot_holds ||--o| orders : "הופכת ל"
    slot_holds ||--o{ payments : "משולמת ב"
    orders ||--o| payments : ""
    payments ||--o{ refunds : "מוחזר ב"
    orders ||--o{ refunds : ""
    orders ||--o{ notifications : ""
    questions ||--o{ notifications : ""
    customers ||--o{ notifications : ""
```

הטבלאות `business_settings`, `weekly_hours`, `closed_dates`, `faq_items`, `admin_users`, `login_codes` ו-`webhook_events` עומדות לבד, בלי מפתחות זרים.

## 8. ריכוז המידע האישי

| טבלה | עמודות |
| --- | --- |
| customers | phone, name |
| login_codes | phone |
| admin_users | email |
| business_settings | owner_phone |
| slot_holds, orders | cake_message (אולי), customer_note (אולי, כולל מידע רפואי אפשרי) |
| questions | body, answer (אולי, כולל מידע רפואי אפשרי) |
| notifications | phone, body |
| webhook_events | payload (אולי) |

**לא נשמרים בכלל:** פרטי כרטיס אשראי, קודי כניסה גלויים וסיסמאות גלויות.

---

## 9. מיפוי סיפורי המשתמש לטבלאות

| # | סיפור | טבלאות ועמודות | מספיק? |
| --- | --- | --- | --- |
| 1 | לראות את כל העוגות עם תמונה, מחיר וגודל | `cakes`: name, image_url, price_agorot, size_label, is_active, sort_order, section_id. `menu_sections` | **כן.** עוגה בלי תמונה מקבלת תמונת ברירת מחדל באתר, ועוגה מוסתרת מסוננת לפי is_active |
| 2 | לסנן לפי צרכים תזונתיים | `dietary_tags`, `cake_dietary_tags`, `cakes.allergens` | **כן.** עוגה עם allergens ריק לא נכללת באף סינון |
| 3 | לראות מה זמין בתאריך שבחרתי | `weekly_hours`, `closed_dates`, `pickup_times`, `business_settings.min_prep_hours`, ספירה ב-`orders` וב-`slot_holds` | **כן, בהתאמה.** "נשארו 3" כבר לא קיים. במקומו מוצג אם יש שעת איסוף פנויה. הצעת "התאריך הקרוב עם מקום" מחושבת מאותן טבלאות |
| 4a | לעדכן מלאי של עוגות מוכנות | — | **יצא מהמוצר.** אין מלאי |
| 4b | לקבוע קיבולת יומית | `pickup_times.capacity` | **חלקי.** הקיבולת קבועה לכל שעה. **חסר:** שינוי קיבולת לתאריך מסוים, למשל "ביום שישי הזה רק 4". נדרשת טבלת `date_capacity_overrides` (תאריך, שעה, קיבולת). כדאי להחליט אם זה נכנס לגרסה 1 |
| 4c | לחסום ימי חופש | `closed_dates`, `weekly_hours` | **כן.** הזמנות קיימות בתאריך שנסגר נשארות. האזהרה לבעל העסק מחושבת מ-`orders` |
| 5 | סימון "אזל" אוטומטי | — | **יצא מהמוצר.** במקומו, שעה מלאה מחושבת מ-capacity מול orders ו-slot_holds |
| 6 | לבחור עוגה, שעת איסוף, ברכה והערה | `slot_holds`: cake_id, pickup_date, pickup_time_id, cake_message, customer_note. אחר כך `orders` | **כן.** הגבלת 25 התווים נאכפת ב-varchar(25) |
| 7a | לשלם באפליקציה | `slot_holds`, `payments`, `webhook_events`, `orders.hold_id` | **כן** |
| 7b | לקבל אישור הזמנה | `orders.order_number`, `business_settings.pickup_address`, `notifications` (type = order_confirmation) | **כן** |
| 8 | תזכורת לפני האיסוף | `notifications` (type = pickup_reminder, scheduled_for), `business_settings.reminder_hours_before`, `orders.status` | **כן.** תזכורת של הזמנה שבוטלה לא נשלחת, כי בודקים את status לפני השליחה |
| 9 | כל ההזמנות לפי שעת איסוף | `orders`: pickup_date, pickup_time, status, cake_message, customer_note. `customers.name`, `cakes.name` | **כן.** "לא נאספה" מסומן ב-status וב-not_collected_at |
| 10 | לשאול שאלה על עוגה | `questions`: customer_id, cake_id, body, asked_at | **כן.** הלקוח צריך להיכנס עם קוד SMS, או למסור שם וטלפון, כדי שתהיה רשומה ב-`customers` |
| 11 | תשובות מיידיות לשאלות נפוצות | `faq_items` | **בהתאמה.** העוזר האוטומטי יצא. במקומו יש דף שאלות נפוצות קבוע |
| 12 | שאלות מגיעות לבעל העסק | `questions`: status, answer, answered_at, owner_reminded_at. `notifications` (owner_new_question, owner_question_reminder, question_answered). `business_settings.owner_phone`, question_reminder_hours | **כן** |

**דרישות מהחלטות ה-CTO, שלא כתובות כסיפור ב-PRD:**

| דרישה | טבלאות |
| --- | --- |
| ביטול עם החזר עד 24 שעות | `orders`: status, cancel_requested_at, cancelled_at. `refunds`, `business_settings.cancellation_hours`, `orders.terms_accepted_at` |
| כניסה עם קוד SMS | `login_codes`, `customer_sessions`, `customers.phone` |
| הזמנה לאותו יום לפי זמן הכנה | `business_settings.min_prep_hours` |
| מדידת OKR ו-KPIs | `orders.source`, `orders.status`, `orders.not_collected_at`, `questions.asked_at`, `questions.answered_at` |
| כניסת בעל העסק | `admin_users` |

## 10. מה חסר או לא החלטנו

1. **קיבולת לתאריך מסוים** (סיפור 4b): לא נתמכת. אפשר להוסיף טבלת `date_capacity_overrides`.
2. **כמה גדלים לאותה עוגה:** כל עוגה היא גודל ומחיר אחד. אם יש לך אותה עוגה בשני גדלים, צריך טבלת `cake_variants`.
3. **הזמנה ידנית מ-WhatsApp או מהטלפון:** הטבלה תומכת בזה (`source`, `hold_id` ריק), אבל **אין לזה סיפור ומסך**. בלי זה, KR1 לא נמדד נכון, כי ההזמנות מ-WhatsApp לא ייספרו.
4. **חשבונית או קבלה:** אין טבלה. תלוי בשאלה הפתוחה מה ה-RFC דורש.
5. **כמה זמן שומרים מידע אישי:** אין מדיניות מחיקה. נדרשת החלטה לפי חוק הגנת הפרטיות.
6. **מידע רפואי בטקסט חופשי** (customer_note, questions.body): להחליט אם לכתוב ללקוחות במפורש לא לכתוב שם מידע רפואי, או לטפל בעמודות האלה כמידע רגיש.
7. **מניעת יותר הזמנות מהקיבולת כששני לקוחות מזמינים יחד:** זו לא עמודה אלא אופן העבודה עם המסד. צריך לבדוק ולשמור את ההחזקה כפעולה אחת שלא ניתנת לחלוקה (RFC, החלטה ג). זה נבדק בניסוי מהפרק האחרון של ה-RFC.
