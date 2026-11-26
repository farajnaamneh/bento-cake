# מפגש 12 · תרגילים

## תרגיל 1: רשימת ההתקנה

ממלאים בזמן ההתקנה, לפי הטבלה ב-`README.md`. במקום Expo Go: האתר נפתח בדפדפן של הטלפון.

## תרגיל 2: ה-Monorepo של המוצר שלכם

| תיקייה | מה יש בה | באיזה כלי בונים |
| --- | --- | --- |
| apps/web | החנות ללקוחות, ואזור הניהול המוגן | Next.js + React + Tailwind + shadcn/ui |
| apps/api | השרת: זמינות, החזקות, תשלום ו-webhook, SMS, Cron | Express + TypeScript + Prisma |
| ~~apps/mobile~~ | אין בגרסה 1.0 (D-11, D-39) | — |
| packages/shared | סוגי מידע וסכמות Zod: הזמנה, טלפון, ברכה עד 25 תווים | TypeScript + Zod |
