import React from "react";
import { contactInfo as localContact } from "../../data/contact";
import { useContactInfo } from "../../hooks/useCMS";

type EmergencyContact = { label: string; description?: string | null; phone?: string | null };

export const EmergencyContactGrid: React.FC<{ contacts: EmergencyContact[] }> = ({ contacts }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
    {contacts.map((contact) => (
      <div
        key={contact.label}
        className="flex flex-col gap-2 p-4 md:p-5 transition-colors hover:bg-[rgba(220,38,38,0.07)]"
        style={{
          background: "rgba(220, 38, 38, 0.04)",
          borderLeft: "3px solid var(--signal-danger, #dc2626)",
        }}
      >
        <p className="text-sm font-semibold" style={{ color: "var(--ink, #020618)" }}>{contact.label}</p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--slate-3, #45556c)" }}>{contact.description}</p>
        {contact.phone && (
          <a
            href={`tel:${contact.phone.replace(/[\s-]/g, "")}`}
            className="self-start data-num text-lg font-semibold underline underline-offset-4 decoration-1 hover:opacity-70 transition-opacity mt-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--signal-danger,#dc2626)] focus-visible:ring-offset-2 rounded-sm"
            style={{ color: "var(--signal-danger, #dc2626)" }}
          >
            {contact.phone}
          </a>
        )}
      </div>
    ))}
  </div>
);

// Samma nödkontakter som /kontakt (contact-info-global, annars src/data/contact.ts),
// så att säkerhetssidan inte får en egen kopia av numren.
const EmergencyContactsSection: React.FC = () => {
  const { data } = useContactInfo(localContact);
  const contacts: EmergencyContact[] = data?.emergencyContacts?.length ? data.emergencyContacts : localContact.emergencyContacts;
  return (
    <section aria-labelledby="nodkontakter" className="mb-12">
      <h2
        id="nodkontakter"
        className="font-serif font-bold text-[26px] md:text-[32px] leading-none tracking-[-0.01em] mb-6"
        style={{ color: "var(--ink-2, #0f172b)" }}
      >
        Nödkontakter
      </h2>
      <EmergencyContactGrid contacts={contacts} />
    </section>
  );
};

export default EmergencyContactsSection;
