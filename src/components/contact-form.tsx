import React, { useState } from "react";
import { MailIcon } from "lucide-react";

/**
 * Kontaktformulär utan backend: det bygger en mailto-länk och öppnar
 * besökarens e-postprogram. Inget skickas från sajten.
 */
const ContactForm: React.FC<{ email: string }> = ({ email: recipient }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `Namn: ${name}\nE-post: ${email}\n\n${message}`;
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject || "Fråga till klubben")}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  const inputStyle: React.CSSProperties = {
    color: "var(--ink-2, #0f172b)",
  };
  const fieldClass = "bg-[var(--background,#fff)] px-4 py-3 text-sm border border-[var(--border,#e2e8f0)] border-b-[var(--slate-2,#64758c)] transition-colors hover:border-[var(--slate-2,#64758c)] focus-visible:outline-none focus-visible:border-[var(--accent,#3774a3)] focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-0";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      aria-label="Kontaktformulär"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--slate-3, #45556c)" }}>
        <span aria-hidden="true" style={{ color: "var(--signal-safety, #b45309)" }}>*</span> = obligatoriskt
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-medium" style={{ color: "var(--slate-3, #45556c)" }}>
            Namn <span aria-hidden="true" style={{ color: "var(--signal-safety, #b45309)" }}>*</span>
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className={fieldClass}
            style={inputStyle}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-medium" style={{ color: "var(--slate-3, #45556c)" }}>
            E-post <span aria-hidden="true" style={{ color: "var(--signal-safety, #b45309)" }}>*</span>
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={fieldClass}
            style={inputStyle}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-medium" style={{ color: "var(--slate-3, #45556c)" }}>
          Ämne <span className="normal-case tracking-normal font-normal">(valfritt)</span>
        </span>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={fieldClass}
          style={inputStyle}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-medium" style={{ color: "var(--slate-3, #45556c)" }}>
          Meddelande <span aria-hidden="true" style={{ color: "var(--signal-safety, #b45309)" }}>*</span>
        </span>
        <textarea
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={6}
          className={`${fieldClass} leading-relaxed resize-y`}
          style={inputStyle}
        />
      </label>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-2">
        <p className="text-xs leading-relaxed" style={{ color: "var(--slate, #62748e)" }}>
          Knappen öppnar ditt e-postprogram med meddelandet ifyllt. Inget skickas förrän du skickar mejlet där.
          <br />
          Fungerar det inte? Mejla direkt till{" "}
          <a href={`mailto:${recipient}`} className="underline underline-offset-4 decoration-1 text-[var(--ink,#020618)] transition-colors hover:text-[var(--accent-strong,#2a5c82)]">
            {recipient}
          </a>
        </p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all hover:-translate-y-px hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#3774a3)] focus-visible:ring-offset-2"
          style={{ background: "var(--accent, #3774a3)" }}
        >
          <MailIcon size={16} strokeWidth={1.8} />
          Skriv e-post
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
