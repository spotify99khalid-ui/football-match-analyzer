import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <SearchX className="h-10 w-10 text-muted-foreground" />
      <h2 className="font-display text-xl font-bold">الصفحة غير موجودة</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        الصفحة التي تبحث عنها غير متوفرة. تأكد من الرابط أو عد إلى الصفحة الرئيسية.
      </p>
      <Button asChild>
        <Link href="/">العودة للرئيسية</Link>
      </Button>
    </div>
  );
}
