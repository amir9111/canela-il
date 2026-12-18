# Canela Sweet Bakery

[האתר בערבית](https://canela-il.pages.dev/) · [האתר בעברית](https://canela-il.pages.dev/he/) · [מארזי סינמון](https://canela-il.pages.dev/#ready)

## עדכון האתר

ענף `main` הוא מקור העדכונים של האתר ב־Cloudflare Pages. שמירת שינוי בענף הזה או מיזוג בקשת שינוי אליו מפעילים את [Publish Canela](https://github.com/amir9111/canela-il/actions/workflows/pages.yml). אפשר להריץ את הפרסום שוב דרך **Run workflow** בענף `main`. עריכה של עותק נפרד של האתר מחייבת העברת השינוי למאגר הזה.

- מחירון ומבצעים נמצאים ב־`dist/prices.js`. בעת שינוי מחיר או תאריך, עדכנו גם את בדיקות המחיר והבון ואת תיאור המבצע ב־`hero.py` במידת הצורך.
- הטעמים והמארזים המוכנים נמצאים ב־`tastes.py` וב־`ready.py`.
- שעות, זמני הכנה ומשלוחים ומידע מאומת ללקוחות נמצאים ב־`service.py`.
- התוכן בשתי השפות נוצר מקובצי Python. קובצי HTML נוצרים מחדש בכל פרסום.
- קובצי העיצוב, הסקריפטים, התמונות והסרטונים נמצאים ב־`dist/`.

## בדיקת גרסה פעילה

ב[יומן הפרסומים](https://github.com/amir9111/canela-il/actions/workflows/pages.yml) פתחו את ההרצה האחרונה בענף `main`. בסיום השלב **Publish and verify** מופיע מזהה הגרסה. השוו אותו ל[מזהה באתר החי](https://canela-il.pages.dev/release.txt). המזהה מתחלף בכל פרסום, גם כשהשינוי אינו נראה בעמוד הבית.

## בדיקות לפני פרסום

להרצה מקומית נחוצים Python 3.10 ומעלה ו־Node.js 24 עם npm. הבנייה ובדיקות האתר אינן מצריכות מפתח פרסום.

```sh
npm run build
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

הבדיקות מכסות מחירים, חישוב הזמנה, קישורים לבון בשתי השפות, נתיבי קבצים ומספר הוואטסאפ. בדיקות הפרסום מדמות תשובות של Cloudflare בלי לפרסם ובלי לשלוח הודעות ללקוחות.

## חיבור ראשוני לפרויקט קיים

1. היעד היחיד הוא פרויקט Pages בשם `canela-il` בכתובת `canela-il.pages.dev`. הקוד קורא את שם ענף הייצור שהוגדר בפרויקט לפני העלאת קבצים.
2. ב[הגדרות הסודות של המאגר](https://github.com/amir9111/canela-il/settings/secrets/actions) הגדירו את `CLOUDFLARE_ACCOUNT_ID` ואת `CLOUDFLARE_API_TOKEN`. [הנפיקו מפתח ייעודי](https://dash.cloudflare.com/profile/api-tokens) בחשבון שמחזיק בפרויקט, עם הרשאת Account → Cloudflare Pages → Edit בלבד. הגבילו לחשבון הנכון. שמרו את המפתח רק כסוד של GitHub Actions. אל תכניסו מפתח לקוד, להודעות או לצילום מסך.
3. הפרסום מוגבל למאגר הציבורי המקורי בענף `main`. הוא משתמש בשרת Linux רגיל של GitHub Actions, ללא שירותי הרצה מוגדלים וללא אחסון תוצרים. אם המאגר יהפוך לפרטי, ההרצה תידלג. אירוח הקבצים הסטטיים נעשה דרך Cloudflare Pages. אין להוסיף מפתחות, פרטי הזמנות או מידע פרטי לקבצים הציבוריים.
4. בדקו שהרצה הסתיימה בהצלחה ב־Actions. בתום הפרסום נבדק מזהה ייחודי להרצה, גם אם רק תמונה השתנתה. מתבצעת השוואה של דפי הבית וההדפסה, קוד הסל והמחירים לכתובת הפעילה. אם בדיקה מקדימה נכשלה, לא מתבצעת העלאה. כישלון בשלב האימות לאחר ההעלאה מחייב בדיקה של הגרסה שכבר נשלחה.
5. אם נדרש שחזור, אפשר להחזיר את השינוי ב־GitHub ולשמור ב־`main`. כך תתפרסם מחדש הגרסה המתוקנת.

[תיעוד Cloudflare לפרסום ישיר מ־GitHub Actions](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) · [ניהול שימוש ב־GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## הזמנה מהירה ומדידה

הכפתור הצף פותח הזמנת סינמון בשלושה שלבים. המחירים בסיכום, בסל ובהודעת הוואטסאפ מחושבים מאותו מחירון. סכום חלקי מוצג כל עוד יש מארז הדורש תמחור. את המידע על זמינות ומשלוחים אפשר לערוך ב־`service.py`, ב־`contact.py` וב־`express.py`.

לאחר הסכמה בלבד, דף הבית שולח ל־`/funnel` את שפת הדף ואת סוג הפעולה. זהו הנתיב היחיד המפעיל פונקציית Pages. בקשת GET ללא פרמטרים בכתובת הייצור מחזירה 204 כשקישור המדידה זמין ואינה סופרת פעולה. כל פעולה נספרת פעם אחת לכל טעינת דף. נספר רק המעבר הראשון להזמנה בוואטסאפ. אי אפשר להסיק מכך אם לקוח שלח הודעה, שילם או קיבל אישור.

בחשבון Cloudflare של בעל האתר אפשר לסכם שבוע של נתונים ב־Analytics Engine באמצעות השאילתה הבאה.

```sql
SELECT blob1 AS event_name, blob2 AS lang, SUM(_sample_interval) AS hits
FROM canela_funnel
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY blob1, blob2
ORDER BY hits DESC
```

- `view`, `menu`, `reviews` מונים צפייה בדף ואינטראקציות עם התפריט וההמלצות.
- `cart_add` ו־`cart_open` מונים הוספה לסל ופתיחת סל עם מוצרים.
- `express_1`, `express_2`, `express_3` מונים כניסות לבחירת כמות, לטעמים ולסיכום בהתאמה.
- `wa_express`, `wa_ready`, `wa_cart`, `wa_checkout`, `wa_repeat` מונים מעברים להזמנה בוואטסאפ מהמסלול המהיר, ממארז מוכן, מהסל, מסיכום עם פרטים ומהזמנה חוזרת בהתאמה.
