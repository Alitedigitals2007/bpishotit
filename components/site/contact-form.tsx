"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { SiteSettings } from "@/lib/types";

export function ContactForm({ settings }: { settings: SiteSettings }) {
  const { contact } = settings;
  const projectTypes = contact.projectTypes
    .map((type) => type.trim())
    .filter(Boolean);
  const enquiryTypes = projectTypes.length ? projectTypes : ["Photography commission"];
  const [name, setName] = useState("");
  const [emailValue, setEmailValue] = useState("");
  const [project, setProject] = useState(enquiryTypes[0]);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(`${project} enquiry from ${name}`);
    const body = encodeURIComponent(
      `Hi BPI team,\n\nMy name is ${name}.\n\nI am planning: ${project}\nPreferred date: ${date || "Flexible"}\nContact email: ${emailValue}\n\n${notes}\n\nThank you!`,
    );
    window.location.href = `mailto:${settings.email}?subject=${subject}&body=${body}`;
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="contact-form__heading">
        <span className="eyebrow">{contact.formEyebrow}</span>
        <h3>{contact.formHeading}</h3>
      </div>

      <div className="contact-form__row">
        <label>
          <span>Your name</span>
          <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" />
        </label>
        <label>
          <span>Email address</span>
          <input required type="email" value={emailValue} onChange={(event) => setEmailValue(event.target.value)} placeholder="you@example.com" />
        </label>
      </div>
      <div className="contact-form__row">
        <label>
          <span>What are we making?</span>
          <select value={project} onChange={(event) => setProject(event.target.value)}>
            {enquiryTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Preferred date</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </div>
      <label>
        <span>Tell us about it</span>
        <textarea
          rows={5}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="The setting, the people, the feeling — anything that helps us understand your idea."
        />
      </label>
      <button className="button button--dark contact-form__submit" type="submit">
        Prepare my email <ArrowUpRight size={17} />
      </button>
      <p className="contact-form__note">{contact.formNote}</p>
    </form>
  );
}
