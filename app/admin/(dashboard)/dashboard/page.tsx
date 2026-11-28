import Link from "next/link";
import { ArrowRight, Image as ImageIcon, Layers, Monitor } from "lucide-react";
import { SafeImage } from "@/components/ui/safe-image";
import { getContent } from "@/lib/content-store-db";

export default async function AdminDashboard() {
  const content = await getContent();
  const publishedPhotos = content.photos.filter((photo) => photo.status === "published");
  const publishedFolders = content.folders.filter((folder) => folder.status === "published");
  const publishedPages = content.pages.filter((page) => page.status === "published");
  const recentPhotos = [...content.photos]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const stats = [
    { label: "Published photographs", value: publishedPhotos.length, icon: ImageIcon },
    { label: "Gallery folders", value: publishedFolders.length, icon: Layers },
    { label: "Published pages", value: publishedPages.length, icon: Monitor },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Overview</span>
          <h1>Good to see you.</h1>
          <p>Here is what is currently live on BPI Shot It.</p>
        </div>
        <div className="admin-heading-actions">
          <Link className="admin-button" href="/admin/pages">Edit pages</Link>
          <Link className="admin-button admin-button--primary" href="/admin/gallery">Manage gallery</Link>
        </div>
      </header>

      <div className="admin-stat-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="admin-stat-card" key={stat.label}>
              <Icon size={18} />
              <strong>{String(stat.value).padStart(2, "0")}</strong>
              <span>{stat.label}</span>
            </article>
          );
        })}
        <article className="admin-stat-card admin-stat-card--updated">
          <span>Last update</span>
          <strong>
            {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
              new Date(content.updatedAt),
            )}
          </strong>
          <p>Version {content.version}</p>
        </article>
      </div>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-kicker">Recent photographs</span>
            <h2>Latest gallery additions</h2>
          </div>
          <Link href="/admin/gallery">Open gallery <ArrowRight size={14} /></Link>
        </div>

        <div className="recent-photos">
          {recentPhotos.map((photo) => {
            const folder = content.folders.find((item) => item.id === photo.folderId);
            return (
              <article key={photo.id}>
                <div className="recent-photo__image">
                  <SafeImage src={photo.src} alt={photo.alt} fill sizes="180px" />
                </div>
                <div>
                  <strong>{photo.title}</strong>
                  <span>{folder?.name || "Unfoldered"}</span>
                </div>
                <span className={`status-pill status-pill--${photo.status}`}>{photo.status}</span>
              </article>
            );
          })}
          {recentPhotos.length === 0 ? <p className="empty-panel">No photographs yet.</p> : null}
        </div>
      </section>

      <section className="admin-panel admin-panel--cta">
        <div>
          <span className="admin-kicker">Quick actions</span>
          <h2>Everything you need to keep the story moving.</h2>
        </div>
        <div className="quick-actions">
          <Link href="/admin/gallery">
            <ImageIcon size={18} />
            Add photographs
            <ArrowRight size={15} />
          </Link>
          <Link href="/admin/pages">
            <Monitor size={18} />
            Edit public pages
            <ArrowRight size={15} />
          </Link>
          <Link href="/admin/settings">
            <Layers size={18} />
            Update studio details
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
