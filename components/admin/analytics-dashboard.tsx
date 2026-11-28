"use client";

import {
  BarChart2,
  Clock,
  LoaderCircle,
  MessageSquare,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/types";

type AnalyticsData = {
  periodDays: number;
  pageViews: {
    total: number;
    byPath: { path: string; count: number }[];
    byDay: { day: string; count: number }[];
  };
  formSubmissions: {
    total: number;
    byStatus: { status: string; count: number }[];
    byType: { projectType: string; count: number }[];
  };
};

export function AnalyticsDashboard({ initialContent }: { initialContent: SiteContent }) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?days=${period}`);
      const result = await res.json();
      if (result.ok) {
        setData(result);
      }
    } catch (error) {
      console.error("Failed to load analytics", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  if (loading) {
    return (
      <div className="admin-panel">
        <LoaderCircle className="spin" size={24} /> Loading analytics…
      </div>
    );
  }

  if (!data) {
    return <div className="admin-panel">Failed to load analytics</div>;
  }

  const formatNumber = (n: number) => n.toLocaleString();

  return (
    <div className="analytics-admin">
      <header className="admin-page-heading">
        <div>
          <span className="admin-kicker">Insights</span>
          <h1>Analytics</h1>
          <p>Track page views and form submissions over the last {period} days.</p>
        </div>
        <div className="admin-heading-actions">
          <select value={period} onChange={(e) => setPeriod(Number(e.target.value))} className="admin-select">
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </header>

      <div className="analytics-grid">
        <article className="analytics-card">
          <div className="analytics-card__icon">
            <Users size={24} />
          </div>
          <div>
            <span className="admin-kicker">Page views</span>
            <strong>{formatNumber(data.pageViews.total)}</strong>
            <small>Total in period</small>
          </div>
        </article>

        <article className="analytics-card">
          <div className="analytics-card__icon">
            <MessageSquare size={24} />
          </div>
          <div>
            <span className="admin-kicker">Form submissions</span>
            <strong>{formatNumber(data.formSubmissions.total)}</strong>
            <small>Total inquiries</small>
          </div>
        </article>

        <article className="analytics-card">
          <div className="analytics-card__icon">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="admin-kicker">Avg. views/day</span>
            <strong>
              {data.pageViews.byDay.length
                ? Math.round(data.pageViews.total / data.pageViews.byDay.length)
                : 0}
            </strong>
            <small>Per day</small>
          </div>
        </article>

        <article className="analytics-card">
          <div className="analytics-card__icon">
            <Clock size={24} />
          </div>
          <div>
            <span className="admin-kicker">Conversion</span>
            <strong>
              {data.pageViews.total
                ? ((data.formSubmissions.total / data.pageViews.total) * 100).toFixed(2) + "%"
                : "0%"}
            </strong>
            <small>Submission rate</small>
          </div>
        </article>
      </div>

      <div className="analytics-charts">
        <section className="admin-panel">
          <h2>Page views by day</h2>
          <div className="chart-bars">
            {data.pageViews.byDay.map((day) => {
              const maxCount = Math.max(...data.pageViews.byDay.map((d) => d.count), 1);
              const heightPct = Math.max((day.count / maxCount) * 100, 4);
              return (
                <div className="chart-bar" key={day.day} style={{ height: `${heightPct}%` }}>
                  <span className="chart-bar__value">{day.count}</span>
                  <span className="chart-bar__label">{new Date(day.day).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </div>
              );
            })}
            {data.pageViews.byDay.length === 0 && <p className="empty-panel">No page views in this period.</p>}
          </div>
        </section>

        <section className="admin-panel">
          <h2>Top pages</h2>
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Path</th>
                <th>Views</th>
              </tr>
            </thead>
            <tbody>
              {data.pageViews.byPath.slice(0, 10).map((item, i) => (
                <tr key={`${item.path}-${i}`}>
                  <td><code>{item.path}</code></td>
                  <td>{formatNumber(item.count)}</td>
                </tr>
              ))}
              {data.pageViews.byPath.length === 0 && (
                <tr>
                  <td colSpan={2} className="empty-panel">No page views recorded.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="admin-panel">
          <h2>Form submissions by status</h2>
          <div className="analytics-stats">
            {data.formSubmissions.byStatus.map((item) => (
              <div className="analytics-stat" key={item.status}>
                <span className="analytics-stat__label">{item.status}</span>
                <strong>{formatNumber(item.count)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <h2>Inquiries by type</h2>
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Project type</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {data.formSubmissions.byType.map((item, i) => (
                <tr key={`${item.projectType}-${i}`}>
                  <td>{item.projectType}</td>
                  <td>{formatNumber(item.count)}</td>
                </tr>
              ))}
              {data.formSubmissions.byType.length === 0 && (
                <tr>
                  <td colSpan={2} className="empty-panel">No form submissions recorded.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function formatNumber(n: number) {
  return n.toLocaleString();
}