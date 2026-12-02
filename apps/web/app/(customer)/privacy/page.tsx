import type { Metadata } from "next";
import Link from "next/link";
import { BusinessDetail, LegalPage, LegalSection, MissingDetail, Pending } from "@/components/bento/legal";

export const metadata: Metadata = { title: "מדיניות פרטיות · Bento.cake" };

// Draft, structured after the Privacy Protection Law (Amendment 13) collection-notice items.
// Facts: NFR-4 (only name and phone), D-02 (no card details), D-28 (no medical info in the note),
// D-34 (one admin), D-35 (SMS for confirmation and "ready" only), db-schema chapter 8.
export default function PrivacyPage() {
  return (
    <LegalPage title="מדיניות פרטיות" updated="28.11.2026">
      <LegalSection title="מי אחראי על המידע">
        <p>
          האתר מופעל בידי <BusinessDetail field="legalName" missing="השם המשפטי של העסק" /> (ח.פ. או עוסק מורשה:{" "}
          <BusinessDetail field="registrationNumber" missing="מספר עוסק או ח.פ." />), בכתובת{" "}
          <BusinessDetail field="businessAddress" missing="כתובת העסק" />.
        </p>
        <p>
          לפניות בנושא פרטיות: <BusinessDetail field="email" missing="כתובת דוא&quot;ל לפניות פרטיות" />
        </p>
      </LegalSection>

      <LegalSection title="איזה מידע אנחנו אוספים">
        <ul>
          <li>שם מלא ומספר טלפון, כשאת מזמינה עוגה.</li>
          <li>פרטי ההזמנה: העוגה, תאריך ושעת האיסוף, הברכה על העוגה וההערה שכתבת.</li>
          <li>תוכן הודעות ה-SMS שנשלחו אלייך על ההזמנה.</li>
        </ul>
        <p>
          <strong className="text-light-on-surface">אנחנו לא שומרים פרטי כרטיס אשראי.</strong> התשלום מתבצע בדף של
          ספק הסליקה, ופרטי הכרטיס לא עוברים דרכנו. אצלנו נשמר רק מזהה התשלום אצל הספק.
        </p>
        <p>
          לא לכתוב בהערה מידע רפואי. על אלרגיות שאלו אותנו לפני ההזמנה.
        </p>
      </LegalSection>

      <LegalSection title="האם חובה למסור את המידע">
        <p>
          שם וטלפון נדרשים כדי להזמין: בלעדיהם אי אפשר לאשר את ההזמנה, לשלוח לך SMS ולזהות אותך באיסוף. ברכה והערה
          הן לבחירתך.
        </p>
        <p>
          <Pending>האם הנוסח הזה מספיק כהודעת יידוע לפי תיקון 13, והאם צריך הודעה קצרה גם ליד הטופס בעמוד התשלום</Pending>
        </p>
      </LegalSection>

      <LegalSection title="למה אנחנו משתמשים במידע">
        <ul>
          <li>כדי להכין את העוגה ולמסור אותה לך באיסוף.</li>
          <li>כדי לשלוח לך SMS: אישור הזמנה, והודעה כשהעוגה מוכנה.</li>
          <li>כדי לטפל בביטול, בהחזר או בשאלה שלך על ההזמנה.</li>
        </ul>
        <p>אנחנו לא שולחים הודעות פרסום, ולא מוכרים את המידע לאף אחד.</p>
      </LegalSection>

      <LegalSection title="מי עוד רואה את המידע">
        <ul>
          <li>בעל העסק בלבד, באזור ניהול מוגן בסיסמה. אין משתמשים נוספים.</li>
          <li>
            ספק הסליקה, שמעבד את התשלום: <MissingDetail>שם הספק, עוד לא נבחר</MissingDetail>
          </li>
          <li>
            ספק ה-SMS, ששולח את ההודעות: <MissingDetail>שם הספק, עוד לא נבחר</MissingDetail>
          </li>
          <li>
            Render, שבו האתר והמסד מאוחסנים: <MissingDetail>מיקום השרתים</MissingDetail>
          </li>
        </ul>
        <p>
          <Pending>האם המידע מועבר אל מחוץ לישראל, ומה צריך לכתוב על כך</Pending>
        </p>
      </LegalSection>

      <LegalSection title="עוגיות (cookies) וכלי מדידה">
        <p>
          <Pending>אילו עוגיות וכלי מדידה האתר משתמש בהם, והאם נדרשת הסכמה</Pending>
        </p>
      </LegalSection>

      <LegalSection title="כמה זמן שומרים את המידע">
        <p>
          <Pending>תקופת השמירה של פרטי ההזמנה ושל תוכן ה-SMS, ומה נמחק בסופה</Pending>
        </p>
      </LegalSection>

      <LegalSection title="אבטחת מידע">
        <p>
          הגישה לפרטי הלקוחות מוגבלת לבעל העסק. שמות, טלפונים ותוכן הודעות לא נרשמים ביומני המערכת.
        </p>
        <p>
          <Pending>אילו חובות אבטחה חלות לפי תקנות אבטחת מידע, ומה צריך לכתוב כאן</Pending>
        </p>
      </LegalSection>

      <LegalSection title="הזכויות שלך">
        <p>
          את יכולה לבקש לעיין במידע שלך, לתקן אותו או למחוק אותו, בפנייה אלינו.
        </p>
        <p>
          <Pending>איך מגישים בקשה, תוך כמה זמן עונים, ומה לא ניתן למחוק (למשל רשומות תשלום)</Pending>
        </p>
      </LegalSection>

      <LegalSection title="קטינים">
        <p>
          <Pending>האם יש גיל מינימלי להזמנה</Pending>
        </p>
      </LegalSection>

      <LegalSection title="שינויים במדיניות">
        <p>
          <Pending>איך מודיעים על שינוי במדיניות</Pending>
        </p>
        <p>
          ראו גם את{" "}
          <Link href="/terms" className="text-light-secondary underline">
            תנאי השימוש
          </Link>{" "}
          ואת{" "}
          <Link href="/cancellation" className="text-light-secondary underline">
            מדיניות הביטולים
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
