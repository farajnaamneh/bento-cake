"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/bento/button";
import { Card } from "@/components/bento/card";
import { Field, FieldHint, inputClasses } from "@/components/bento/field";
import { Icon } from "@/components/bento/icon";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO(stage 6): POST the password to the API, which checks ADMIN_PASSWORD and sets an httpOnly cookie.
    router.push("/admin/orders");
  }

  return (
    <div className="flex-1 flex flex-col justify-center px-page-margin py-gutter-xl gap-gutter-lg">
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <div className="w-16 h-16 rounded-full bg-light-secondary-container border border-light-secondary flex items-center justify-center">
          <Icon name="cake" filled className="text-headline-lg text-light-on-secondary-container" />
        </div>
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">Bento.cake · ניהול</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">אזור האופה לניהול הזמנות</p>
      </div>
      <Card className="p-gutter-lg">
        <form onSubmit={submit} className="flex flex-col gap-gutter-md">
          <Field label="סיסמת ניהול">
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(inputClasses, "pl-gutter-xl pr-gutter-md")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "הסתרת הסיסמה" : "הצגת הסיסמה"}
                className="absolute left-gutter-sm text-light-on-surface-variant hover:text-light-primary p-gutter-xs"
              >
                <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-title-md" />
              </button>
            </div>
            <FieldHint>הכניסה נשמרת בדפדפן באופן מאובטח</FieldHint>
          </Field>
          <Button type="submit" size="lg" block>
            כניסה לניהול
          </Button>
        </form>
      </Card>
      <div className="flex justify-center">
        <ButtonLink href="/" variant="outline">
          <Icon name="storefront" className="text-title-md" />
          <span>חזרה לתפריט הלקוחות</span>
        </ButtonLink>
      </div>
    </div>
  );
}
