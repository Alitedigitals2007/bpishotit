"use client";

import { Check, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { sendContent } from "@/components/admin/admin-api";
import type { ContactMethod, Service, SiteContent, SocialLink, Stat } from "@/lib/types";

type State = { type: "idle" | "saving" | "saved" | "error"; message?: string };

export function SiteSettingsEditor({ initialContent }: { initialContent: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [state, setState] = useState<State>({ type: "idle" });
  const settings = content.settings;

  const update = (patch: Partial<typeof settings>) => {
    setContent((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
    setState({ type: "idle" });
  };

  const updateService = (id: string, patch: Partial<Service>) => {
    update({ services: settings.services.map((service) => (service.id === id ? { ...service, ...patch } : service)) });
  };

  const updateStat = (id: string, patch: Partial<Stat>) => {
    update({ stats: settings.stats.map((stat) => (stat.id === id ? { ...stat, ...patch } : stat)) });
  };

  const updateContact = (patch: Partial<typeof settings.contact>) => {
    update({ contact: { ...settings.contact, ...patch } });
  };

  const updatePhone = (id: string, patch: Partial<ContactMethod>) => {
    update({ phones: settings.phones.map((phone) => (phone.id === id ? { ...phone, ...patch } : phone)) });
  };

  const updateSocial = (id: string, patch: Partial<SocialLink>) => {
    update({ socials: settings.socials.map((social) => (social.id === id ? { ...social, ...patch } : social)) });
  };

  const addPhone = () => {
    update({
      phones: [
        ...settings.phones,
        { id: `phone-${Date.now()}`, label: "New number", value: "+234 000 000 0000" },
      ],
    });
  };

  const addSocial = () => {
    update({
      socials: [
        ...settings.socials,
        { id: `social-${Date.now()}`, label: "New social", url: "https://" },
      ],
    });
  };

  const updateProjectType = (index: number, value: string) => {
    update({
      contact: {
        ...settings.contact,
        projectTypes: settings.contact.projectTypes.map((type, itemIndex) =>
          itemIndex === index ? value : type,
        ),
      },
    });
  };

  const addProjectType = () => {
    updateContact({ projectTypes: [...settings.contact.projectTypes, "New enquiry type"] });
  };

  const addService = () => {
    update({
      services: [
        ...settings.services,
        {
          id: `service-${Date.now()}`,
          title: "New service",
          description: "Describe this offering in one clear sentence.",
          icon: "camera",
        },
      ],
    });
  };

  const addStat = () => {
    update({
      stats: [
        ...settings.stats,
        { id: `stat-${Date.now()}`, value: "01", label: "New number" },
      ],
    });
  };

  const save = async () => {
    setState({ type: "saving" });
    try {
      const saved = await sendContent(content);
      setContent(saved);
      setState({ type: "saved", message: "Studio settings saved and updated live." });
    } catch (error) {
      setState({ type: "error", message: (error as Error).message });
    }
  };

  return (
    <div className="settings-editor">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Content · Settings</span>
          <h1>Site settings</h1>
          <p>Control the studio identity, homepage copy and contact details.</p>
        </div>
        <div className="admin-heading-actions">
          <button className="admin-button admin-button--primary" type="button" onClick={save} disabled={state.type === "saving"}>
            {state.type === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            {state.type === "saving" ? "Saving…" : "Save settings"}
          </button>
        </div>
      </header>

      {state.message ? <p className={`admin-notice admin-notice--${state.type}`}>{state.message}</p> : null}

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Identity</span>
            <h2>Studio details</h2>
          </div>
        </div>
        <div className="form-grid form-grid--2">
          <label>
            <span>Studio name</span>
            <input value={settings.brandName} onChange={(event) => update({ brandName: event.target.value })} />
          </label>
          <label>
            <span>Tagline</span>
            <input value={settings.brandTagline} onChange={(event) => update({ brandTagline: event.target.value })} />
          </label>
          <label>
            <span>Email</span>
            <input value={settings.email} onChange={(event) => update({ email: event.target.value })} />
          </label>
          <label>
            <span>Studio location line</span>
            <input value={settings.location} onChange={(event) => update({ location: event.target.value })} />
          </label>
        </div>
        <label>
          <span>Announcement line</span>
          <input value={settings.announcement} onChange={(event) => update({ announcement: event.target.value })} />
        </label>
        <label>
          <span>Footer note</span>
          <textarea rows={2} value={settings.footerNote} onChange={(event) => update({ footerNote: event.target.value })} />
        </label>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Contact page</span>
            <h2>Contact details & social links</h2>
          </div>
          <div className="folder-editor__actions">
            <button className="admin-button" type="button" onClick={addPhone}><Plus size={14} /> Add number</button>
            <button className="admin-button" type="button" onClick={addSocial}><Plus size={14} /> Add social</button>
          </div>
        </div>

        <div className="form-grid form-grid--3">
          <label>
            <span>Section eyebrow</span>
            <input value={settings.contact.eyebrow} onChange={(event) => updateContact({ eyebrow: event.target.value })} />
          </label>
          <label>
            <span>Availability line</span>
            <input value={settings.contact.availability} onChange={(event) => updateContact({ availability: event.target.value })} />
          </label>
          <label>
            <span>Response time</span>
            <input value={settings.contact.responseTime} onChange={(event) => updateContact({ responseTime: event.target.value })} />
          </label>
        </div>

        <label>
          <span>Contact headline</span>
          <textarea rows={2} value={settings.contact.heading} onChange={(event) => updateContact({ heading: event.target.value })} />
        </label>

        <label>
          <span>Contact introduction</span>
          <textarea rows={3} value={settings.contact.intro} onChange={(event) => updateContact({ intro: event.target.value })} />
        </label>

        <label>
          <span>Address / location</span>
          <input value={settings.contact.address} onChange={(event) => updateContact({ address: event.target.value })} />
        </label>

        <div className="form-grid form-grid--3">
          <label>
            <span>Form eyebrow</span>
            <input value={settings.contact.formEyebrow} onChange={(event) => updateContact({ formEyebrow: event.target.value })} />
          </label>
          <label>
            <span>Form headline</span>
            <input value={settings.contact.formHeading} onChange={(event) => updateContact({ formHeading: event.target.value })} />
          </label>
          <label>
            <span>Form note</span>
            <input value={settings.contact.formNote} onChange={(event) => updateContact({ formNote: event.target.value })} />
          </label>
        </div>

        <div className="contact-admin-grid">
          <div>
            <span className="admin-kicker">Phone numbers</span>
            <div className="repeat-list">
              {settings.phones.map((phone) => (
                <div className="repeat-row repeat-row--contact" key={phone.id}>
                  <input value={phone.label} placeholder="Label" onChange={(event) => updatePhone(phone.id, { label: event.target.value })} />
                  <input value={phone.value} placeholder="+234..." onChange={(event) => updatePhone(phone.id, { value: event.target.value })} />
                  <button className="icon-button" type="button" onClick={() => update({ phones: settings.phones.filter((item) => item.id !== phone.id) })} aria-label="Remove phone number">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {settings.phones.length === 0 ? <p className="empty-panel">No phone numbers added yet.</p> : null}
            </div>
            <button className="admin-button" type="button" onClick={addPhone}><Plus size={14} /> Add phone number</button>
          </div>

          <div>
            <span className="admin-kicker">Social links</span>
            <div className="repeat-list">
              {settings.socials.map((social) => (
                <div className="repeat-row repeat-row--contact" key={social.id}>
                  <input value={social.label} placeholder="Instagram" onChange={(event) => updateSocial(social.id, { label: event.target.value })} />
                  <input value={social.url} placeholder="https://..." onChange={(event) => updateSocial(social.id, { url: event.target.value })} />
                  <button className="icon-button" type="button" onClick={() => update({ socials: settings.socials.filter((item) => item.id !== social.id) })} aria-label="Remove social link">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {settings.socials.length === 0 ? <p className="empty-panel">No social links added yet.</p> : null}
            </div>
            <button className="admin-button" type="button" onClick={addSocial}><Plus size={14} /> Add social link</button>
          </div>
        </div>

        <div>
          <div className="admin-panel__heading">
            <span className="admin-kicker">Contact form enquiry types</span>
            <button className="admin-button" type="button" onClick={addProjectType}><Plus size={14} /> Add type</button>
          </div>
          <div className="repeat-list">
            {settings.contact.projectTypes.map((type, index) => (
              <div className="repeat-row repeat-row--single" key={`${type}-${index}`}>
                <input value={type} onChange={(event) => updateProjectType(index, event.target.value)} />
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => updateContact({ projectTypes: settings.contact.projectTypes.filter((_, itemIndex) => itemIndex !== index) })}
                  aria-label="Remove enquiry type"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Homepage hero</span>
            <h2>First impression</h2>
          </div>
        </div>
        <div className="form-grid form-grid--2">
          <label>
            <span>Eyebrow</span>
            <input value={settings.heroEyebrow} onChange={(event) => update({ heroEyebrow: event.target.value })} />
          </label>
          <label>
            <span>Hero image URL</span>
            <input value={settings.heroImage} onChange={(event) => update({ heroImage: event.target.value })} />
          </label>
        </div>
        <label>
          <span>Hero headline</span>
          <textarea rows={2} value={settings.heroTitle} onChange={(event) => update({ heroTitle: event.target.value })} />
          <small>Each word animates into place automatically.</small>
        </label>
        <label>
          <span>Supporting copy</span>
          <textarea rows={3} value={settings.heroSubtitle} onChange={(event) => update({ heroSubtitle: event.target.value })} />
        </label>
        <div className="form-grid form-grid--3">
          <label>
            <span>Primary button</span>
            <input value={settings.heroCtaLabel} onChange={(event) => update({ heroCtaLabel: event.target.value })} />
          </label>
          <label>
            <span>Secondary button</span>
            <input value={settings.heroSecondaryLabel} onChange={(event) => update({ heroSecondaryLabel: event.target.value })} />
          </label>
          <label>
            <span>Image alt text</span>
            <input value={settings.heroImageAlt} onChange={(event) => update({ heroImageAlt: event.target.value })} />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Homepage intro</span>
            <h2>Intro & numbers</h2>
          </div>
          <button className="admin-button" type="button" onClick={addStat}><Plus size={14} /> Add number</button>
        </div>
        <div className="form-grid form-grid--2">
          <label>
            <span>Intro eyebrow</span>
            <input value={settings.introEyebrow} onChange={(event) => update({ introEyebrow: event.target.value })} />
          </label>
          <label>
            <span>Intro headline</span>
            <input value={settings.introTitle} onChange={(event) => update({ introTitle: event.target.value })} />
          </label>
        </div>
        <label>
          <span>Intro paragraph</span>
          <textarea rows={4} value={settings.introBody} onChange={(event) => update({ introBody: event.target.value })} />
        </label>
        <div className="repeat-list">
          {settings.stats.map((stat) => (
            <div className="repeat-row repeat-row--compact" key={stat.id}>
              <input value={stat.value} onChange={(event) => updateStat(stat.id, { value: event.target.value })} />
              <input value={stat.label} onChange={(event) => updateStat(stat.id, { label: event.target.value })} />
              <button className="icon-button" type="button" onClick={() => update({ stats: settings.stats.filter((item) => item.id !== stat.id) })} aria-label="Remove number">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Homepage services</span>
            <h2>What you offer</h2>
          </div>
          <button className="admin-button" type="button" onClick={addService}><Plus size={14} /> Add service</button>
        </div>
        <div className="form-grid form-grid--3">
          <label>
            <span>Section eyebrow</span>
            <input value={settings.servicesEyebrow} onChange={(event) => update({ servicesEyebrow: event.target.value })} />
          </label>
          <label>
            <span>Section headline</span>
            <input value={settings.servicesTitle} onChange={(event) => update({ servicesTitle: event.target.value })} />
          </label>
          <label>
            <span>Section copy</span>
            <input value={settings.servicesBody} onChange={(event) => update({ servicesBody: event.target.value })} />
          </label>
        </div>
        <div className="repeat-list">
          {settings.services.map((service) => (
            <div className="repeat-row" key={service.id}>
              <input className="repeat-row__title" value={service.title} onChange={(event) => updateService(service.id, { title: event.target.value })} />
              <textarea rows={2} value={service.description} onChange={(event) => updateService(service.id, { description: event.target.value })} />
              <select value={service.icon} onChange={(event) => updateService(service.id, { icon: event.target.value as Service["icon"] })}>
                <option value="camera">Camera</option>
                <option value="heart">Heart</option>
                <option value="sparkles">Sparkles</option>
                <option value="briefcase">Briefcase</option>
              </select>
              <button className="icon-button" type="button" onClick={() => update({ services: settings.services.filter((item) => item.id !== service.id) })} aria-label="Remove service">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Testimonial</span>
            <h2>Client words</h2>
          </div>
        </div>
        <label>
          <span>Quote</span>
          <textarea rows={3} value={settings.testimonialQuote} onChange={(event) => update({ testimonialQuote: event.target.value })} />
        </label>
        <label>
          <span>Author</span>
          <input value={settings.testimonialAuthor} onChange={(event) => update({ testimonialAuthor: event.target.value })} />
        </label>
      </section>

      <div className="sticky-save">
        <span>{state.message ?? "Remember to save your changes."}</span>
        <button className="admin-button admin-button--primary" type="button" onClick={save} disabled={state.type === "saving"}>
          {state.type === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
          {state.type === "saving" ? "Saving…" : "Save all settings"}
        </button>
      </div>
    </div>
  );
}
