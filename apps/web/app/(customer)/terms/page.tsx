import type { Metadata } from "next";
import Link from "next/link";
import { BusinessDetail, LegalPage, LegalSection, Pending } from "@/components/bento/legal";

export const metadata: Metadata = { title: "תנאי שימוש · Bento.cake" };

// Draft. Facts: D-02 (pay in advance on the provider's page, order exists only after payment),
// D-03 (24h rule), D-07 (greeting up to 25 characters + free note), D-10 (same-day orders by prep time),
// D-28 (no medical info in the note). Pickup only: deliveries are never in scope (CLAUDE.md).
export default function TermsPage() {
  return (
    <LegalPage title="תנאי שימוש" updated="28.11.2026">
      <LegalSection title="מי אנחנו">
        <p>
          Bento.cake היא מאפייה של עוגות ומגשים מתוקים לפי הזמנה, שמופעלת בידי{" "}
          <BusinessDetail field="legalName" missing="השם המשפטי של העסק" /> (ח.פ. או עוסק מורשה:{" "}
          <BusinessDetail field="registrationNumber" missing="מספר עוסק או ח.פ." />), בכתובת{" "}
          <BusinessDetail field="businessAddress" missing="כתובת העסק" />. טלפון:{" "}
          <BusinessDetail field="phone" missing="מספר הטלפון של העסק" />.
        </p>
        <p>הנוסח פונה בלשון נקבה מטעמי נוחות, ומתייחס לכל המינים.</p>
      </LegalSection>

      <LegalSection title="איך מזמינים">
        <ul>
          <li>בוחרים עוגה, תאריך ושעת איסוף מבין השעות הפנויות, וכותבים ברכה (עד 25 תווים) והערה.</li>
          <li>
            שעה פנויה רק אם יש בה מקום, ביום שהמאפייה פתוחה, ואם נשאר מספיק זמן להכין את העוגה. אפשר להזמין גם לאותו
            יום, לפי זמן ההכנה.
          </li>
          <li>בזמן התשלום השעה שמורה לך לזמן קצר.</li>
          <li>
            ההזמנה נקבעת רק אחרי שהתשלום עבר. אז נשלח אלייך SMS עם אישור ההזמנה.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="מחיר ותשלום">
        <p>
          המחיר מוצג בשקלים בעמוד העוגה ובסיכום ההזמנה, והוא המחיר שתשלמי. התשלום מלא ומראש, בדף התשלום של ספק
          הסליקה. פרטי הכרטיס לא עוברים דרכנו.
        </p>
        <p>
          <Pending>האם המחיר כולל מע&quot;מ, ואיך זה מוצג</Pending>
        </p>
      </LegalSection>

      <LegalSection title="איסוף">
        <p>
          העוגות נמסרות באיסוף עצמי בלבד, בתאריך ובשעה שבחרת, בכתובת{" "}
          <BusinessDetail field="pickupAddress" missing="כתובת האיסוף" />.
          אין משלוחים.
        </p>
        <p>
          <Pending>מה קורה בהזמנה שלא נאספה (ראו גם מדיניות הביטולים)</Pending>
        </p>
      </LegalSection>

      <LegalSection title="ביטול והחזר">
        <p>
          ביטול עד 24 שעות לפני שעת האיסוף מזכה בהחזר מלא. אחר כך אין החזר. הפרטים המלאים ב
          <Link href="/cancellation" className="text-light-secondary underline">
            מדיניות הביטולים
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="אלרגנים, ברכה והערה">
        <ul>
          <li>רשימת האלרגנים של כל עוגה מופיעה בעמוד העוגה. על אלרגיות שאלו אותנו לפני ההזמנה.</li>
          <li>לא לכתוב בהערה מידע רפואי.</li>
          <li>
            <Pending>האם העסק רשאי לסרב לברכה או להערה (למשל תוכן פוגעני), ומה קורה אז</Pending>
          </li>
          <li>
            <Pending>האם העוגה המוכנה עשויה להיראות שונה מהתמונה, ואיך לנסח זאת</Pending>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="פרטיות">
        <p>
          איזה מידע אנחנו אוספים ולמה, ב
          <Link href="/privacy" className="text-light-secondary underline">
            מדיניות הפרטיות
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="אחריות">
        <p>
          <Pending>הגבלת אחריות של העסק, במסגרת המותר בדין</Pending>
        </p>
      </LegalSection>

      <LegalSection title="נגישות">
        <p>
          פרטים על נגישות האתר ודרכי פנייה ב
          <Link href="/accessibility" className="text-light-secondary underline">
            הצהרת הנגישות
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="שינויים בתנאים">
        <p>
          <Pending>איך מודיעים על שינוי בתנאים, ועל אילו הזמנות הוא חל</Pending>
        </p>
      </LegalSection>

      <LegalSection title="דין ושיפוט">
        <p>
          <Pending>הדין החל ובית המשפט המוסמך</Pending>
        </p>
      </LegalSection>

      <LegalSection title="יצירת קשר ותלונות">
        <p>
          טלפון: <BusinessDetail field="phone" missing="מספר הטלפון של העסק" /> · דוא&quot;ל:{" "}
          <BusinessDetail field="email" missing="כתובת דוא&quot;ל" />
        </p>
      </LegalSection>
    </LegalPage>
  );
}
