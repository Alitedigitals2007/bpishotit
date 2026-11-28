"use client";

import { CheckCircle, Clock, LoaderCircle, Trash2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/types";

type Submission = {
  id: string;
  name: string;
  email: string;
  projectType: string;
  preferredDate: string | null;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  createdAt: string;
};

type Stats = { status: string; count: number }[];

export function FormSubmissions({ initialContent }: { initialContent: SiteContent }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [stats, setStats] = useState<Stats>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/form-submissions");
      const data = await res.json();
      if (data.ok) {
        setSubmissions(data.submissions);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to load submissions", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id: string, status: Submission["status"]) => {
    setUpdating(id);
    try {
      const res = await fetch("/api/admin/form-submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setUpdating(null);
    }
  };

  const deleteSubmission = async (id: string) => {
    if (!window.confirm("Delete this submission?")) return;
    try {
      const res = await fetch(`/api/admin/form-submissions?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusConfig: Record<Submission["status"], { label: string; icon: React.ReactNode; color: string }> = {
    new: { label: "New", icon: <CheckCircle size={14} />, color: "#22c55e" },
    read: { label: "Read", icon: <Clock size={14} />, color: "#3b82f6" },
    replied: { label: "Replied", icon: <CheckCircle size={14} />, color: "#8b5cf6" },
    archived: { label: "Archived", icon: <XCircle size={14} />, color: "#9ca3af" },
  };

  return (
    <div className="forms-admin">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Engagement</span>
          <h1>Form submissions</h1>
          <p>Messages from the contact form on your website.</p>
        </div>
      </header>

      {loading ? (
        <div className="admin-panel"><LoaderCircle className="spin" size={24} /> Loading…</div>
      ) : (
        <>
          <div className="admin-stat-grid">
            {stats.map((stat) => (
              <article className="admin-stat-card" key={stat.status}>
                <span className="admin-kicker">{stat.status}</span>
                <strong>{stat.count}</strong>
              </article>
            ))}
          </div>

          <section className="admin-panel">
            <div className="submissions-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => {
                    const config = statusConfig[sub.status];
                    return (
                      <tr key={sub.id}>
                        <td>{formatDate(sub.createdAt)}</td>
                        <td>
                          <strong>{sub.name}</strong>
                          <br />
                          <small>{sub.preferredDate ? `Date: ${sub.preferredDate}` : "No date"}</small>
                        </td>
                        <td>{sub.email}</td>
                        <td>{sub.projectType}</td>
                        <td>
                          <select
                            value={sub.status}
                            onChange={(e) => updateStatus(sub.id, e.target.value as Submission["status"])}
                            disabled={updating === sub.id}
                            className="status-select"
                          >
                            {Object.entries(statusConfig).map(([key, cfg]) => (
                              <option key={key} value={key}>
                                {cfg.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className="icon-button"
                            onClick={() => deleteSubmission(sub.id)}
                            disabled={updating === sub.id}
                            aria-label="Delete submission"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {submissions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-panel">
                        No form submissions yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}