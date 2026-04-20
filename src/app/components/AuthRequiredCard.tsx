import { Link } from "react-router-dom";
import { LockKeyhole, UserCircle2 } from "lucide-react";
import { getAccountText } from "../accountText";
import { useI18n } from "../i18n";

export function AuthRequiredCard() {
  const { lang } = useI18n();
  const text = getAccountText(lang);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-card rounded-[24px] border border-border shadow-lg p-6 md:p-8 text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <LockKeyhole size={30} />
        </div>
        <h2 className="text-2xl text-foreground mb-3">{text.authRequiredTitle}</h2>
        <p className="text-muted-foreground mb-6">{text.authRequiredText}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all"
        >
          <UserCircle2 size={18} />
          {text.authRequiredButton}
        </Link>
      </div>
    </div>
  );
}
