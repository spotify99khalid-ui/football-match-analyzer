export function Footer() {
  return (
    <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
      <div className="container">
        <p>
          البيانات مقدَّمة من{" "}
          <a
            href="https://www.api-football.com/"
            target="_blank"
            rel="noreferrer"
            className="text-flood-500 hover:underline"
          >
            API-Football
          </a>
          . جميع التوقعات احتمالية ولا تُعد نصيحة مراهنات أو ضمانًا لأي نتيجة.
        </p>
      </div>
    </footer>
  );
}
