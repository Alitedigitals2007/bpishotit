"use client";

import { ArrowUpRight, CheckCircle, LoaderCircle, AlertCircle } from "lucide-react";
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
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: emailValue,
          projectType: project,
          preferredDate: date || null,
          message: notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Submission failed");
      }

      setStatus("success");
      setName("");
      setEmailValue("");
      setDate("");
      setNotes("");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong");
    }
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
          <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" disabled={status === "submitting"} />
        </label>
        <label>
          <span>Email address</span>
          <input required type="email" value={emailValue} onChange={(event) => setEmailValue(event.target.value)} placeholder="you@example.com" disabled={status === "submitting"} />
        </label>
      </div>
      <div className="contact-form__row">
        <label>
          <span>What are we making?</span>
          <select value={project} onChange={(event) => setProject(event.target.value)} disabled={status === "submitting"}>
            {enquiryTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Preferred date</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} disabled={status === "submitting"} />
        </label>
      </div>
      <label>
        <span>Tell us about it</span>
        <textarea
          rows={5}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="The setting, the people, the feeling — anything that helps us understand your idea."
          disabled={status === "submitting"}
        />
      </label>

      {status === "success" && (
        <div className="contact-form__success">
          <CheckCircle size={20} />
          <span>Thanks! We received your message and will get back to you soon.</span>
        </div>
      )}

      {status === "error" && (
        <div className="contact-form__error">
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      <button className="button button--dark contact-form__submit" type="submit" disabled={status === "submitting" || status === "success"}>
        {status === "submitting" ? (
          <>
            <LoaderCircle className="spin" size={17} />
            Sending…
          </>
        ) : status === "success" ? (
          <>
            <CheckCircle size={17} />
            Sent!
          </>
        ) : (
          <>
            Prepare my email <ArrowUpRight size={17} />
          </>
        )}
      </button>
      <p className="contact-form__note">{contact.formNote}</p>
    </form>
  );
}