"use client";

import { Check, Eye, EyeOff, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { sendContent, slugify } from "@/components/admin/admin-api";
import type { PageContent, SiteContent } from "@/lib/types";

export function PagesEditor({ initialContent }: { initialContent: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [selectedId, setSelectedId] = useState(initialContent.pages[0]?.id ?? "");
  const [state, setState] = useState<{ type: "idle" | "saving" | "saved" | "error"; message?: string }>({
    type: "idle",
  });

  const selected = useMemo(
    () => content.pages.find((page) => page.id === selectedId),
    [content.pages, selectedId],
  );

  const updatePage = (patch: Partial<PageContent>) => {
    if (!selected) return;
    setContent((current) => ({
      ...current,
      pages: current.pages.map((page) => (page.id === selected.id ? { ...page, ...patch } : page)),
    }));
    setState({ type: "idle" });
  };

  const addPage = () => {
    const pageNumber = content.pages.length + 1;
    const newPage: PageContent = {
      id: `page-${Date.now()}`,
      slug: `new-story-${pageNumber}`,
      title: "A new story waiting to be told.",
      eyebrow: `Chapter ${pageNumber}`,
      summary: "Add a short introduction that appears beneath the page title.",
      body: "Start writing your page here.\n\nBreak paragraphs with a blank line. Add a line in CAPS to create a small section heading.",
      coverImage: "",
      coverImageAlt: "",
      seoDescription: "",
      showInNav: false,
      status: "draft",
      order: content.pages.length + 1,
      updatedAt: new Date().toISOString(),
    };
    setContent((current) => ({ ...current, pages: [...current.pages, newPage] }));
    setSelectedId(newPage.id);
    setState({ type: "idle" });
  };

  const removePage = (id: string) => {
    if (!window.confirm("Delete this page permanently?")) return;
    const remaining = content.pages.filter((page) => page.id !== id);
    setContent({ ...content, pages: remaining });
    setSelectedId(remaining[0]?.id ?? "");
  };

  const save = async () => {
    setState({ type: "saving" });
    try {
      const saved = await sendContent(content);
      setContent(saved);
      setState({ type: "saved", message: "All page changes are live." });
    } catch (error) {
      setState({ type: "error", message: (error as Error).message });
    }
  };

  return (
    <div className="editor-layout">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Content · Pages</span>
          <h1>Pages</h1>
          <p>Edit your public story, service and contact pages.</p>
        </div>
        <div className="admin-heading-actions">
          <button className="admin-button" type="button" onClick={addPage}>
            <Plus size={15} /> New page
          </button>
          <button className="admin-button admin-button--primary" type="button" onClick={save} disabled={state.type === "saving"}>
            {state.type === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            {state.type === "saving" ? "Saving…" : "Save pages"}
          </button>
        </div>
      </header>

      {state.message ? (
        <p className={`admin-notice admin-notice--${state.type}`}>{state.message}</p>
      ) : null}

      <div className="editor-split">
        <aside className="record-list">
          <span className="record-list__label">Your pages ({content.pages.length})</span>
          {content.pages
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((page) => (
              <button
                className={page.id === selectedId ? "active" : ""}
                type="button"
                onClick={() => setSelectedId(page.id)}
                key={page.id}
              >
                <span>
                  <strong>{page.title}</strong>
                  <small>/{page.slug}</small>
                </span>
                <i className={`status-dot status-dot--${page.status}`} />
              </button>
            ))}
        </aside>

        {selected ? (
          <div className="editor-form">
            <div className="editor-form__title">
              <div>
                <span className="admin-kicker">Editing page</span>
                <h2>{selected.title}</h2>
              </div>
              <span className={`status-pill status-pill--${selected.status}`}>{selected.status}</span>
            </div>

            <div className="form-grid form-grid--2">
              <label>
                <span>Page title</span>
                <input
                  value={selected.title}
                  onChange={(event) => updatePage({ title: event.target.value })}
                />
              </label>
              <label>
                <span>URL slug</span>
                <input
                  value={selected.slug}
                  onChange={(event) => updatePage({ slug: slugify(event.target.value) })}
                />
              </label>
            </div>

            <label>
              <span>Eyebrow / small label</span>
              <input
                value={selected.eyebrow}
                onChange={(event) => updatePage({ eyebrow: event.target.value })}
                placeholder="Our story"
              />
            </label>

            <label>
              <span>Introduction shown in the page header</span>
              <textarea
                rows={3}
                value={selected.summary}
                onChange={(event) => updatePage({ summary: event.target.value })}
              />
            </label>

            <label>
              <span>Page body</span>
              <textarea
                className="body-editor"
                rows={14}
                value={selected.body}
                onChange={(event) => updatePage({ body: event.target.value })}
              />
              <small>Leave a blank line between paragraphs. Write a line in ALL CAPS to add a small heading.</small>
            </label>

            <div className="form-grid form-grid--2">
              <label>
                <span>Cover image URL</span>
                <input
                  value={selected.coverImage}
                  onChange={(event) => updatePage({ coverImage: event.target.value })}
                  placeholder="/uploads/my-image.jpg"
                />
              </label>
              <label>
                <span>Cover image alt text</span>
                <input
                  value={selected.coverImageAlt}
                  onChange={(event) => updatePage({ coverImageAlt: event.target.value })}
                  placeholder="Describe the image"
                />
              </label>
            </div>

            <label>
              <span>Search description</span>
              <input
                value={selected.seoDescription}
                onChange={(event) => updatePage({ seoDescription: event.target.value })}
                placeholder="A short summary for search results and social shares."
              />
            </label>

            <div className="editor-form__options">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={selected.status === "published"}
                  onChange={(event) => updatePage({ status: event.target.checked ? "published" : "draft" })}
                />
                <span className="toggle__track"><i /></span>
                <span className="toggle__label">
                  {selected.status === "published" ? <Eye size={14} /> : <EyeOff size={14} />}
                  {selected.status === "published" ? "Visible to the public" : "Saved as a draft"}
                </span>
              </label>

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={selected.showInNav}
                  onChange={(event) => updatePage({ showInNav: event.target.checked })}
                />
                <span className="toggle__track"><i /></span>
                <span className="toggle__label">Show in navigation</span>
              </label>

              <label className="order-field">
                <span>Order</span>
                <input
                  type="number"
                  min={0}
                  value={selected.order}
                  onChange={(event) => updatePage({ order: Number(event.target.value) })}
                />
              </label>
            </div>

            <div className="editor-form__footer">
              <button className="admin-button admin-button--danger" type="button" onClick={() => removePage(selected.id)}>
                <Trash2 size={15} /> Delete page
              </button>
              <button className="admin-button admin-button--primary" type="button" onClick={save} disabled={state.type === "saving"}>
                {state.type === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
                Save changes
              </button>
            </div>
          </div>
        ) : (
          <div className="empty-panel editor-form">
            <h2>No pages yet.</h2>
            <p>Create your first page to start editing content.</p>
            <button className="admin-button admin-button--primary" type="button" onClick={addPage}>
              <Plus size={15} /> Create page
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
