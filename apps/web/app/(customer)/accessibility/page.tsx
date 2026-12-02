import type { Metadata } from "next";
import Link from "next/link";
import { BusinessDetail, LegalPage, LegalSection, MissingDetail, Pending } from "@/components/bento/legal";

export const metadata: Metadata = { title: "הצהרת נגישות · Bento.cake" };

// Draft accessibility statement (compliance audit 2026-12-02, finding 1). Structure follows the Israeli
// service-accessibility regulations (2013, internet chapter). No conformance level is claimed until the
// site is audited, and contact details stay "missing" until the owner provides real ones.
export default function AccessibilityPage() {
  return (
    <LegalPage title="הצהרת נגישות" updated="02.12.2026">
      <LegalSection title="המחויבות שלנו">
        <p>
          אנחנו רוצים שכל אחד ואחת יוכלו להזמין עוגה באתר, כולל אנשים עם מוגבלות. אם משהו באתר לא נוח או לא עובד
          בשבילך, נשמח שתכתבי לנו, ונעזור להשלים את ההזמנה בדרך אחרת.
        </p>
      </LegalSection>

      <LegalSection title="רמת הנגישות של האתר">
        <p>
          <Pending>
            לפי איזה תקן ורמה האתר הונגש (למשל ת&quot;י 5568, רמה AA), אחרי בדיקת נגישות של האתר המלא, ומה נבדק
          </Pending>
        </p>
      </LegalSection>

      <LegalSection title="מה עשינו באתר">
        <ul>
          <li>האתר בעברית, מימין לשמאל, ומותאם לטלפון.</li>
          <li>אפשר לעבור בין הקישורים והכפתורים במקלדת, ורואים איפה נמצאים.</li>
          <li>לתמונות העוגות יש תיאור בטקסט.</li>
        </ul>
        <p>
          <Pending>אילו התאמות נוספות נבדקו ואושרו בבדיקת הנגישות</Pending>
        </p>
      </LegalSection>

      <LegalSection title="מה עדיין לא נגיש">
        <p>
          <Pending>חלקים באתר שעוד לא הונגשו, ואיך מקבלים את אותו שירות בדרך אחרת</Pending>
        </p>
      </LegalSection>

      <LegalSection title="נגישות בנקודת האיסוף">
        <p>
          <Pending>הסדרי הנגישות במקום האיסוף: כניסה, מדרגות, חניית נכים</Pending>
        </p>
      </LegalSection>

      <LegalSection title="פניות בנושא נגישות">
        <p>
          רכז או רכזת הנגישות: <MissingDetail>שם</MissingDetail>
        </p>
        <p>
          טלפון: <BusinessDetail field="phone" missing="מספר טלפון לפניות נגישות" /> · דוא&quot;ל:{" "}
          <BusinessDetail field="email" missing="כתובת דוא&quot;ל לפניות נגישות" />
        </p>
        <p>
          <Pending>האם העסק חייב במינוי רכז נגישות (לפי מספר העובדים), ותוך כמה זמן עונים לפנייה</Pending>
        </p>
      </LegalSection>

      <LegalSection title="מסמכים נוספים">
        <p>
          ראו גם את{" "}
          <Link href="/terms" className="text-light-secondary underline">
            תנאי השימוש
          </Link>{" "}
          ואת{" "}
          <Link href="/privacy" className="text-light-secondary underline">
            מדיניות הפרטיות
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
