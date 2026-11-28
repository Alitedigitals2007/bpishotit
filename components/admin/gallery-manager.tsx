"use client";

import {
  Check,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Images,
  LoaderCircle,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { readImageSize, sendContent, slugify, uploadImage, uploadCoverImage } from "@/components/admin/admin-api";
import { SafeImage } from "@/components/ui/safe-image";
import type { GalleryFolder, Photo, SiteContent } from "@/lib/types";

type State = { type: "idle" | "saving" | "saved" | "error"; message?: string };

export function GalleryManager({ initialContent }: { initialContent: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [activeFolderId, setActiveFolderId] = useState(initialContent.folders[0]?.id ?? "");
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [state, setState] = useState<State>({ type: "idle" });
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [draftFolder, setDraftFolder] = useState({ name: "", description: "" });
  const fileInput = useRef<HTMLInputElement>(null);

  const folders = useMemo(
    () => [...content.folders].sort((a, b) => a.order - b.order),
    [content.folders],
  );

  const activeFolder = folders.find((folder) => folder.id === activeFolderId) ?? folders[0];

  const folderPhotos = useMemo(
    () =>
      content.photos
        .filter((photo) => photo.folderId === activeFolder?.id)
        .sort((a, b) => a.order - b.order),
    [activeFolder?.id, content.photos],
  );

  const editingPhoto = folderPhotos.find((photo) => photo.id === editingPhotoId);

  const updateFolder = (patch: Partial<GalleryFolder>) => {
    if (!activeFolder) return;
    setContent((current) => ({
      ...current,
      folders: current.folders.map((folder) =>
        folder.id === activeFolder.id ? { ...folder, ...patch } : folder,
      ),
    }));
    setState({ type: "idle" });
  };

  const updatePhoto = (id: string, patch: Partial<Photo>) => {
    setContent((current) => ({
      ...current,
      photos: current.photos.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)),
    }));
    setState({ type: "idle" });
  };

  const persist = async (nextContent?: SiteContent) => {
    const target = nextContent ?? content;
    setState({ type: "saving" });
    try {
      const saved = await sendContent(target);
      setContent(saved);
      setState({ type: "saved", message: "Gallery published." });
      return saved;
    } catch (error) {
      setState({ type: "error", message: (error as Error).message });
      return null;
    }
  };

  const createFolder = () => {
    const name = draftFolder.name.trim();
    if (!name) return;
    const slug = slugify(name);
    const duplicate = content.folders.some((folder) => folder.slug === slug);

    if (duplicate) {
      setState({ type: "error", message: "A folder with that slug already exists." });
      return;
    }

    const folder: GalleryFolder = {
      id: `folder-${Date.now()}`,
      name,
      slug,
      description: draftFolder.description.trim() || "A fresh collection waiting for your images.",
      coverImage: activeFolder?.coverImage ?? content.settings.heroImage,
      coverImageAlt: name,
      status: "published",
      order: content.folders.length + 1,
    };

    setContent((current) => ({ ...current, folders: [...current.folders, folder] }));
    setActiveFolderId(folder.id);
    setDraftFolder({ name: "", description: "" });
    setCreatingFolder(false);
    setState({ type: "idle" });
  };

  const deleteFolder = (folder: GalleryFolder) => {
    const related = content.photos.filter((photo) => photo.folderId === folder.id).length;
    const message = related
      ? `Delete “${folder.name}” and its ${related} photograph${related === 1 ? "" : "s"}?`
      : `Delete “${folder.name}”?`;

    if (!window.confirm(message)) return;

    setContent((current) => ({
      ...current,
      folders: current.folders.filter((item) => item.id !== folder.id),
      photos: current.photos.filter((photo) => photo.folderId !== folder.id),
    }));
    setEditingPhotoId(null);
    setState({ type: "idle" });
  };

  const addPhotoManually = () => {
    if (!activeFolder) return;

    const photo: Photo = {
      id: `photo-${Date.now()}`,
      folderId: activeFolder.id,
      title: "Untitled photograph",
      description: "Add a short caption for this frame.",
      src: folderPhotos[0]?.src ?? content.settings.heroImage,
      alt: activeFolder.name,
      width: 1600,
      height: 2000,
      status: "draft",
      featured: false,
      order: folderPhotos.length + 1,
      createdAt: new Date().toISOString(),
    };

    setContent((current) => ({ ...current, photos: [...current.photos, photo] }));
    setEditingPhotoId(photo.id);
    setState({ type: "idle" });
  };

  const uploadFiles = async (files: File[]) => {
    if (!activeFolder || files.length === 0) return;
    setUploading(true);
    setState({ type: "saving", message: `Uploading ${files.length} image${files.length === 1 ? "" : "s"}…` });

    try {
      const uploaded: Photo[] = [];

      for (const [index, file] of files.entries()) {
        const result = await uploadImage(file);
        const dimensions = await readImageSize(file);

        uploaded.push({
          id: `photo-${Date.now()}-${index}`,
          folderId: activeFolder.id,
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Untitled photograph",
          description: "Add a short caption for this frame.",
          src: result.src,
          alt: file.name,
          width: dimensions.width,
          height: dimensions.height,
          status: "published",
          featured: false,
          order: folderPhotos.length + index + 1,
          createdAt: new Date().toISOString(),
        });
      }

      const nextContent: SiteContent = {
        ...content,
        photos: [...content.photos, ...uploaded],
      };

      setContent(nextContent);
      setEditingPhotoId(uploaded[0]?.id ?? null);
      await persist(nextContent);
    } catch (error) {
      setState({ type: "error", message: (error as Error).message });
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (photo: Photo) => {
    if (!window.confirm(`Delete “${photo.title}” permanently?`)) return;
    setContent((current) => ({
      ...current,
      photos: current.photos.filter((item) => item.id !== photo.id),
    }));
    setEditingPhotoId(null);
    setState({ type: "idle" });
  };

  const duplicateSlug = (slug: string, id: string) =>
    content.folders.some((folder) => folder.id !== id && folder.slug === slug);

  return (
    <div className="gallery-manager">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Content · Gallery</span>
          <h1>Gallery</h1>
          <p>Create folders, upload photographs and publish them to the public archive.</p>
        </div>
        <div className="admin-heading-actions">
          <button className="admin-button" type="button" onClick={() => setCreatingFolder(true)}>
            <FolderPlus size={15} /> New folder
          </button>
          <button className="admin-button admin-button--primary" type="button" onClick={() => persist()} disabled={state.type === "saving"}>
            {state.type === "saving" ? <LoaderCircle className="spin" size={15} /> : <Check size={15} />}
            {state.type === "saving" ? "Saving…" : "Save gallery"}
          </button>
        </div>
      </header>

      {state.message ? <p className={`admin-notice admin-notice--${state.type}`}>{state.message}</p> : null}

      <section className="folder-section">
        <div className="section-row-heading">
          <div>
            <span className="admin-kicker">Picture folders</span>
            <h2>{folders.length} collection{folders.length === 1 ? "" : "s"}</h2>
          </div>
          <span>Publish status controls what the public sees.</span>
        </div>

        <div className="folder-grid">
          {folders.map((folder) => {
            const count = content.photos.filter((photo) => photo.folderId === folder.id).length;
            return (
              <button
                className={`folder-card ${folder.id === activeFolder?.id ? "active" : ""}`}
                type="button"
                onClick={() => {
                  setActiveFolderId(folder.id);
                  setEditingPhotoId(null);
                }}
                key={folder.id}
              >
                <span className="folder-card__cover">
                  <SafeImage src={folder.coverImage} alt={folder.coverImageAlt} fill sizes="300px" />
                  <i>{count}</i>
                </span>
                <span className="folder-card__copy">
                  <strong>{folder.name}</strong>
                  <small>/{folder.slug}</small>
                </span>
                <i className={`status-dot status-dot--${folder.status}`} />
              </button>
            );
          })}

          <button className="folder-card folder-card--new" type="button" onClick={() => setCreatingFolder(true)}>
            <FolderPlus size={24} />
            <strong>Add folder</strong>
            <small>Create a new picture collection</small>
          </button>
        </div>

        {creatingFolder ? (
          <div className="inline-form">
            <div>
              <label>
                <span>Folder name</span>
                <input autoFocus value={draftFolder.name} onChange={(event) => setDraftFolder({ ...draftFolder, name: event.target.value })} placeholder="e.g. Traditional weddings" />
              </label>
              <label>
                <span>Description</span>
                <input value={draftFolder.description} onChange={(event) => setDraftFolder({ ...draftFolder, description: event.target.value })} placeholder="A short line for the public gallery" />
              </label>
            </div>
            <div className="inline-form__actions">
              <button className="admin-button" type="button" onClick={() => setCreatingFolder(false)}>Cancel</button>
              <button className="admin-button admin-button--primary" type="button" onClick={createFolder} disabled={!draftFolder.name.trim()}>
                Create folder
              </button>
            </div>
          </div>
        ) : null}
      </section>

      {activeFolder ? (
        <>
          <section className="admin-panel folder-editor">
            <div className="admin-panel__heading">
              <div>
                <span className="admin-kicker">Selected folder</span>
                <h2>{activeFolder.name}</h2>
              </div>
              <div className="folder-editor__actions">
                <button
                  className={`admin-button ${activeFolder.status === "published" ? "" : "admin-button--primary"}`}
                  type="button"
                  onClick={() => updateFolder({ status: activeFolder.status === "published" ? "draft" : "published" })}
                >
                  {activeFolder.status === "published" ? <EyeOff size={15} /> : <Eye size={15} />}
                  {activeFolder.status === "published" ? "Make private" : "Publish folder"}
                </button>
                <button className="admin-button admin-button--danger" type="button" onClick={() => deleteFolder(activeFolder)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>

            <div className="form-grid form-grid--3">
              <label>
                <span>Folder name</span>
                <input value={activeFolder.name} onChange={(event) => updateFolder({ name: event.target.value })} />
              </label>
              <label>
                <span>URL slug</span>
                <input value={activeFolder.slug} onChange={(event) => updateFolder({ slug: slugify(event.target.value) })} />
                {duplicateSlug(activeFolder.slug, activeFolder.id) ? <small className="form-error">Slug already exists.</small> : null}
              </label>
              <label>
                <span>Order</span>
                <input type="number" min={0} value={activeFolder.order} onChange={(event) => updateFolder({ order: Number(event.target.value) })} />
              </label>
            </div>
            <div className="form-grid form-grid--2">
              <label>
                <span>Description</span>
                <input value={activeFolder.description} onChange={(event) => updateFolder({ description: event.target.value })} />
              </label>
              <label>
                <span>Cover image URL</span>
                <div className="input-with-action">
                  <input value={activeFolder.coverImage} onChange={(event) => updateFolder({ coverImage: event.target.value })} />
                  <button
                    type="button"
                    onClick={() => updateFolder({ coverImage: folderPhotos[0]?.src ?? activeFolder.coverImage })}
                    disabled={!folderPhotos.length}
                  >
                    Use first photo
                  </button>
                </div>
              </label>
            </div>
            <label>
              <span>Cover image alt text</span>
              <input value={activeFolder.coverImageAlt} onChange={(event) => updateFolder({ coverImageAlt: event.target.value })} />
            </label>
          </section>

          <section className="admin-panel photo-panel">
            <div className="admin-panel__heading">
              <div>
                <span className="admin-kicker">Pictures</span>
                <h2>{folderPhotos.length} photograph{folderPhotos.length === 1 ? "" : "s"}</h2>
              </div>
              <div className="folder-editor__actions">
                <button className="admin-button" type="button" onClick={addPhotoManually} disabled={uploading}>
                  <Plus size={15} /> Add by URL
                </button>
                <button className="admin-button admin-button--primary" type="button" onClick={() => fileInput.current?.click()} disabled={uploading}>
                  {uploading ? <LoaderCircle className="spin" size={15} /> : <UploadCloud size={15} />}
                  {uploading ? "Uploading…" : "Upload images"}
                </button>
              </div>
            </div>

            <input
              ref={fileInput}
              className="visually-hidden"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={(event) => {
                void uploadFiles(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
            />

            <div
              className={`drop-zone ${dragging ? "dragging" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void uploadFiles(Array.from(event.dataTransfer.files ?? []));
              }}
              onClick={() => fileInput.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") fileInput.current?.click();
              }}
            >
              <ImagePlus size={26} />
              <strong>Drop photographs here</strong>
              <span>or click to browse · JPG, PNG, WebP, AVIF up to 15 MB</span>
            </div>

            <div className="photo-admin-grid">
              {folderPhotos.map((photo, index) => (
                <article className={`photo-admin-card ${photo.id === editingPhotoId ? "editing" : ""}`} key={photo.id}>
                  <button className="photo-admin-card__preview" type="button" onClick={() => setEditingPhotoId(photo.id === editingPhotoId ? null : photo.id)}>
                    <SafeImage src={photo.src} alt={photo.alt} fill sizes="240px" />
                    <i>{String(index + 1).padStart(2, "0")}</i>
                  </button>
                  <div className="photo-admin-card__meta">
                    <strong>{photo.title}</strong>
                    <span className={`status-pill status-pill--${photo.status}`}>{photo.status}</span>
                  </div>
                  <div className="photo-admin-card__actions">
                    <button type="button" onClick={() => updatePhoto(photo.id, { status: photo.status === "published" ? "draft" : "published" })}>
                      {photo.status === "published" ? <EyeOff size={14} /> : <Eye size={14} />}
                      {photo.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button type="button" onClick={() => removePhoto(photo)}><Trash2 size={14} /> Delete</button>
                  </div>
                </article>
              ))}
              {folderPhotos.length === 0 ? (
                <div className="empty-panel photo-admin-empty">
                  <Images size={28} />
                  <p>No photographs in this folder yet.</p>
                </div>
              ) : null}
            </div>
          </section>

          {editingPhoto ? (
            <section className="admin-panel photo-editor">
              <div className="admin-panel__heading">
                <div>
                  <span className="admin-kicker">Edit photograph</span>
                  <h2>{editingPhoto.title}</h2>
                </div>
                <div className="folder-editor__actions">
                  <button className="admin-button admin-button--danger" type="button" onClick={() => removePhoto(editingPhoto)}>
                    <Trash2 size={15} /> Delete
                  </button>
                  <button className="admin-button admin-button--primary" type="button" onClick={() => persist()}>
                    <Check size={15} /> Save photograph
                  </button>
                </div>
              </div>

              <div className="photo-editor__layout">
                <div className="photo-editor__image">
                  <SafeImage src={editingPhoto.src} alt={editingPhoto.alt} fill sizes="400px" />
                </div>
                <div className="photo-editor__fields">
                  <div className="form-grid form-grid--2">
                    <label>
                      <span>Title</span>
                      <input value={editingPhoto.title} onChange={(event) => updatePhoto(editingPhoto.id, { title: event.target.value })} />
                    </label>
                    <label>
                      <span>Alt text (accessibility)</span>
                      <input value={editingPhoto.alt} onChange={(event) => updatePhoto(editingPhoto.id, { alt: event.target.value })} />
                    </label>
                  </div>
                  <label>
                    <span>Caption</span>
                    <textarea rows={3} value={editingPhoto.description} onChange={(event) => updatePhoto(editingPhoto.id, { description: event.target.value })} />
                  </label>
                  <div className="form-grid form-grid--3">
                    <label>
                      <span>Image URL</span>
                      <input value={editingPhoto.src} onChange={(event) => updatePhoto(editingPhoto.id, { src: event.target.value })} />
                    </label>
                    <label>
                      <span>Folder</span>
                      <select value={editingPhoto.folderId} onChange={(event) => updatePhoto(editingPhoto.id, { folderId: event.target.value })}>
                        {folders.map((folder) => <option value={folder.id} key={folder.id}>{folder.name}</option>)}
                      </select>
                    </label>
                    <label>
                      <span>Order</span>
                      <input type="number" min={0} value={editingPhoto.order} onChange={(event) => updatePhoto(editingPhoto.id, { order: Number(event.target.value) })} />
                    </label>
                  </div>
                  <div className="editor-form__options">
                    <label className="toggle">
                      <input type="checkbox" checked={editingPhoto.status === "published"} onChange={(event) => updatePhoto(editingPhoto.id, { status: event.target.checked ? "published" : "draft" })} />
                      <span className="toggle__track"><i /></span>
                      <span className="toggle__label">Visible to the public</span>
                    </label>
                    <label className="toggle">
                      <input type="checkbox" checked={editingPhoto.featured} onChange={(event) => updatePhoto(editingPhoto.id, { featured: event.target.checked })} />
                      <span className="toggle__track"><i /></span>
                      <span className="toggle__label">Feature on homepage</span>
                    </label>
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </>
      ) : (
        <div className="empty-panel">
          <FolderPlus size={28} />
          <h2>No folders yet.</h2>
          <p>Create a picture folder to start building your gallery.</p>
          <button className="admin-button admin-button--primary" type="button" onClick={() => setCreatingFolder(true)}>Create folder</button>
        </div>
      )}
    </div>
  );
}
