import type { Metadata } from "next";
import Link from "next/link";
import { AskWhatsApp } from "@/components/bento/ask-whatsapp";
import { BusinessDetail, HOW_TO_CANCEL_ID, LegalPage, LegalSection, Pending } from "@/components/bento/legal";
import { BUSINESS } from "@/lib/mock-data";

export const metadata: Metadata = { title: "מדיניות ביטולים · Bento.cake" };

// Draft. Facts from docs/decisions.md: D-02 (pay in advance on the provider's page), D-03 (24h rule),
// D-07 (personal greeting and note), D-10 (same-day orders). Cancel and refund are manual in 1.0 (PRD 8).
export default function CancellationPage() {
  const hours = BUSINESS.cancellationHours;
  return (
    <LegalPage title="מדיניות ביטולים" updated="28.11.2026">
      <LegalSection title="על מה המדיניות חלה">
        <p>
          כל עוגה נאפית במיוחד לפי הזמנה אישית: העוגה שבחרת, הברכה שכתבת, ההערה שלך ותאריך ושעת האיסוף. התשלום מלא
          ומראש, בדף התשלום של ספק הסליקה.
        </p>
        <p>
          <Pending>
            האם חל על עוגה אישית החריג לזכות הביטול בעסקת מכר מרחוק (טובין שיוצרו לפי הזמנה מיוחדת, טובין פסידים),
            ואיך הכלל שלמטה מתיישב עם חוק הגנת הצרכן
          </Pending>
        </p>
      </LegalSection>

      <LegalSection title="ביטול והחזר">
        <ul>
          <li>
            ביטול עד {hours} שעות לפני שעת האיסוף: החזר מלא של הסכום ששולם.
          </li>
          <li>ביטול בפחות מ-{hours} שעות לפני שעת האיסוף: אין החזר.</li>
          <li>
            הזמנה שהאיסוף שלה בעוד פחות מ-{hours} שעות, כולל הזמנה לאותו יום, לא ניתנת לביטול. נציג לך את זה לפני
            התשלום, ונבקש שתאשרי שקראת.
          </li>
        </ul>
        <p>
          <Pending>האם נגבים דמי ביטול, ובאיזה סכום</Pending>
        </p>
      </LegalSection>

      <LegalSection title="איך מבטלים" id={HOW_TO_CANCEL_ID}>
        <p>
          כרגע מבטלים בפנייה אלינו. כתבו לנו את מספר ההזמנה שקיבלתם ב-SMS, ואנחנו נאשר את הביטול.
        </p>
        <p>
          טלפון: <BusinessDetail field="phone" missing="מספר הטלפון של העסק" /> · דוא&quot;ל:{" "}
          <BusinessDetail field="email" missing="כתובת דוא&quot;ל לביטולים" />
        </p>
        <AskWhatsApp label="לביטול: כתבו לנו ב-WhatsApp" size="md" block />
        <p>
          <Pending>
            האם פנייה ב-WhatsApp, בטלפון או בדוא&quot;ל מספיקה, או שנדרשת אפשרות ביטול באתר עצמו, באותה דרך שבה
            הוזמנה העוגה
          </Pending>
        </p>
      </LegalSection>

      <LegalSection title="מתי ואיך מקבלים את ההחזר">
        <p>ההחזר חוזר לאמצעי התשלום ששימש להזמנה, דרך ספק הסליקה.</p>
        <p>
          <Pending>תוך כמה ימים מתבצע ההחזר</Pending>
        </p>
      </LegalSection>

      <LegalSection title="כשהעוגה לא נאספה">
        <p>
          <Pending>מה קורה בהזמנה שלא נאספה בשעה שנקבעה: כמה זמן שומרים את העוגה, והאם יש החזר</Pending>
        </p>
      </LegalSection>

      <LegalSection title="כשאנחנו צריכים לבטל">
        <p>
          <Pending>מה הלקוח מקבל אם העסק לא יכול להכין את ההזמנה או לא יכול למסור אותה במועד</Pending>
        </p>
      </LegalSection>

      <LegalSection title="קבלה">
        <p>
          <Pending>חשבונית או קבלה על כל תשלום ועל כל החזר, ומי מפיק אותן (העסק או ספק הסליקה). צריך גם רואה חשבון</Pending>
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
