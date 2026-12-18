# Canela Sweet Bakery

[האתר בערבית](https://canela-il.pages.dev/) · [האתר בעברית](https://canela-il.pages.dev/he/) · [מארזי סינמון](https://canela-il.pages.dev/#ready)

## עדכון האתר

ענף `main` הוא מקור העדכונים של האתר ב־Cloudflare Pages. אחרי ההגדרה הראשונית, שמירת שינוי בענף הזה או מיזוג בקשת שינוי אליו מפעילים את [Publish Canela](https://github.com/amir9111/canela-il/actions/workflows/pages.yml). אפשר להריץ את הפרסום שוב דרך **Run workflow** בענף `main`. עריכה של עותק נפרד של האתר מחייבת העברת השינוי למאגר הזה.

- מחירון ומבצעים נמצאים ב־`dist/prices.js`. בעת שינוי מחיר או תאריך, עדכנו גם את בדיקות המחיר והבון ואת תיאור המבצע ב־`hero.py` במידת הצורך.
- הטעמים והמארזים המוכנים נמצאים ב־`tastes.py` וב־`ready.py`.
- שעות, זמני הכנה ומשלוחים ומידע מאומת ללקוחות נמצאים ב־`service.py`.
- התוכן בשתי השפות נוצר מקובצי Python. קובצי HTML נוצרים מחדש בכל פרסום.
- קובצי העיצוב, הסקריפטים, התמונות והסרטונים נמצאים ב־`dist/`.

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
3. במאגר פרטי יש לוודא שאין אפשרות לחיוב מעבר למכסה, למשל חשבון ללא אמצעי תשלום או תקציב GitHub Actions של אפס עם עצירת שימוש. רק לאחר מכן הגדירו במשתני המאגר את `CANELA_FREE_CONFIRMED` לערך `true`. המשתנה הוא אישור בדיקה בלבד. הוא לא משנה הגדרות חיוב. בדקו זאת מחדש אם משתנות הגדרות החיוב. במאגר ציבורי מופעל שרת Linux רגיל ללא צורך במשתנה זה.
4. בדקו שהרצה הסתיימה בהצלחה ב־Actions. בתום הפרסום נבדק מזהה ייחודי להרצה, גם אם רק תמונה השתנתה. מתבצעת השוואה של דפי הבית וההדפסה, קוד הסל והמחירים לכתובת הפעילה. אם בדיקה מקדימה נכשלה, לא מתבצעת העלאה. כישלון בשלב האימות לאחר ההעלאה מחייב בדיקה של הגרסה שכבר נשלחה.
5. אם נדרש שחזור, אפשר להחזיר את השינוי ב־GitHub ולשמור ב־`main`. כך תתפרסם מחדש הגרסה המתוקנת.

[תיעוד Cloudflare לפרסום ישיר מ־GitHub Actions](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) · [ניהול שימוש ב־GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
