"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CivicIcon from "@/components/CivicIcon";

type NavIcon = "map" | "video" | "review" | "chart";

const navLinks: Array<{ href: string; label: string; icon: NavIcon; description: string }> = [
  { href: "/", label: "Live Map", icon: "map", description: "Traffic cameras" },
  { href: "/demo", label: "Offline Video", icon: "video", description: "Upload + monitor" },
  { href: "/review", label: "Officer Review", icon: "review", description: "Incident queue" },
];

const proposalLink: { href: string; label: string; icon: NavIcon; description: string } = {
  href: "/proposal",
  label: "Proposal",
  icon: "chart",
  description: "Presentation deck",
};

function readNotificationSetting() {
  if (typeof window === "undefined") return true;
  const stored = window.localStorage.getItem("traffic-notifications-enabled");
  return stored === null ? true : stored === "true";
}

type BrowserNotificationStatus = NotificationPermission | "unsupported";

function readBrowserNotificationStatus(): BrowserNotificationStatus {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

function getBrowserPermissionLabel(status: BrowserNotificationStatus) {
  if (status === "granted") return "Browser popups allowed";
  if (status === "denied") return "Browser popups blocked";
  if (status === "default") return "Browser permission not requested";
  return "Browser notifications unsupported";
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(readNotificationSetting);
  const [browserPermission, setBrowserPermission] = useState<BrowserNotificationStatus>("unsupported");

  useEffect(() => {
    document.body.dataset.leftNavOpen = isOpen ? "true" : "false";
    window.dispatchEvent(new CustomEvent("traffic-left-nav-change", { detail: { isOpen } }));
  }, [isOpen]);

  useEffect(() => {
    setBrowserPermission(readBrowserNotificationStatus());
  }, []);

  useEffect(() => {
    document.body.dataset.notificationsEnabled = notificationsEnabled ? "true" : "false";
    window.localStorage.setItem("traffic-notifications-enabled", String(notificationsEnabled));
    window.dispatchEvent(new CustomEvent("traffic-notifications-change", { detail: { enabled: notificationsEnabled } }));
  }, [notificationsEnabled]);

  async function requestBrowserPopupPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setBrowserPermission("unsupported");
      return "unsupported" as BrowserNotificationStatus;
    }

    if (Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      setBrowserPermission(permission);
      return permission;
    }

    setBrowserPermission(Notification.permission);
    return Notification.permission;
  }

  async function toggleNotifications() {
    const nextValue = !notificationsEnabled;
    setNotificationsEnabled(nextValue);

    if (nextValue) {
      await requestBrowserPopupPermission();
    }
  }

  async function testWarningAlert() {
    if (!notificationsEnabled) return;
    await requestBrowserPopupPermission();
    window.dispatchEvent(new CustomEvent("traffic-warning-test"));
  }

  return (
    <>
      <div className="group fixed inset-y-0 left-0 z-[1300] hidden w-10 items-center justify-start lg:flex">
        {!isOpen ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open left navigation"
            aria-expanded={isOpen}
            className="-ml-1 flex h-16 w-10 items-center justify-center rounded-r-xl border border-l-0 border-slate-300 bg-white/95 text-xl font-black text-navy opacity-0 shadow-soft backdrop-blur-xl transition-all duration-200 hover:w-12 hover:bg-blue-50 hover:text-lagoon group-hover:opacity-100 focus:opacity-100"
          >
            ›
          </button>
        ) : null}
      </div>

      <aside
        className={`gov-shell fixed bottom-4 left-4 top-4 z-[1250] hidden w-24 flex-col items-center rounded-[1.5rem] px-3 py-4 transition-transform duration-300 ease-out lg:flex ${
          isOpen ? "translate-x-0" : "pointer-events-none -translate-x-[8rem]"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close left navigation"
          className="absolute -right-4 top-1/2 flex h-12 w-8 -translate-y-1/2 items-center justify-center rounded-r-xl border border-l-0 border-slate-300 bg-white/95 text-xl font-black text-slate-600 shadow-soft transition hover:bg-blue-50 hover:text-lagoon"
        >
          ‹
        </button>

        <Link href="/" className="group flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy text-sm font-black text-white shadow-soft transition group-hover:scale-105">
            <span className="tracking-tight">ATI</span>
          </div>
          <span className="text-center text-[10px] font-black uppercase leading-3 tracking-[0.18em] text-lagoon">
            Quy Nhon
          </span>
        </Link>

        <nav className="mt-7 flex flex-1 flex-col items-center gap-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              title={`${link.label} · ${link.description}`}
              className="group relative flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-navy shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-lagoon hover:shadow-soft"
            >
              <CivicIcon name={link.icon} className="h-5 w-5" />
              <span className="pointer-events-none absolute left-[4.3rem] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs shadow-soft group-hover:block">
                <span className="block font-black text-navy">{link.label}</span>
                <span className="block font-semibold text-slate-500">{link.description}</span>
              </span>
            </Link>
          ))}
        </nav>

        <div className="relative flex flex-col items-center gap-3">
          <Link
            href={proposalLink.href}
            title={`${proposalLink.label} · ${proposalLink.description}`}
            className="group relative flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-navy shadow-sm transition hover:border-blue-300 hover:bg-white hover:text-lagoon hover:shadow-soft"
          >
            <CivicIcon name={proposalLink.icon} className="h-5 w-5" />
            <span className="pointer-events-none absolute left-[4rem] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs shadow-soft group-hover:block">
              <span className="block font-black text-navy">{proposalLink.label}</span>
              <span className="block font-semibold text-slate-500">{proposalLink.description}</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSettingsOpen((value) => !value)}
            aria-label="Open settings"
            aria-expanded={settingsOpen}
            className={`group relative flex h-12 w-12 items-center justify-center rounded-xl border shadow-sm transition ${
              settingsOpen ? "border-blue-200 bg-blue-50 text-lagoon" : "border-slate-200 bg-slate-50 text-navy hover:border-blue-200 hover:bg-blue-50 hover:text-lagoon"
            }`}
          >
            <CivicIcon name="settings" className="h-5 w-5" />
            <span className="pointer-events-none absolute left-[4rem] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs shadow-soft group-hover:block">
              <span className="block font-black text-navy">Settings</span>
              <span className="block font-semibold text-slate-500">Warning alerts</span>
            </span>
          </button>

          <div className="group relative flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700" title="System online">
            <CivicIcon name="online" className="h-5 w-5" />
            <span className="pointer-events-none absolute left-[4rem] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs shadow-soft group-hover:block">
              <span className="block font-black text-navy">System online</span>
              <span className="block font-semibold text-slate-500">Core services active</span>
            </span>
          </div>

          <div className="group relative flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy shadow-sm">
            <span className="text-[11px] font-black tracking-tight">▲</span>
            <span className="pointer-events-none absolute left-[4rem] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs shadow-soft group-hover:block">
              <span className="block font-black text-navy">Deployed on Vercel</span>
              <span className="block font-semibold text-slate-500">Live public website</span>
            </span>
          </div>

          {settingsOpen ? (
            <div className="gov-shell absolute bottom-0 left-[4.3rem] w-80 rounded-[1.5rem] p-5 text-left">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-lagoon">Settings</p>
                  <h3 className="mt-2 text-xl font-black text-navy">Dashboard preferences</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-lg font-black text-slate-600 transition hover:bg-slate-200"
                  aria-label="Close settings"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-black text-navy">Warning alerts</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Controls dashboard alerts, browser popups, and automatic voice alerts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleNotifications}
                    className={`relative h-8 w-14 rounded-full transition ${notificationsEnabled ? "bg-lagoon" : "bg-slate-300"}`}
                    aria-pressed={notificationsEnabled}
                  >
                    <span
                      className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${notificationsEnabled ? "left-7" : "left-1"}`}
                    />
                  </button>
                </div>
                <p className={`mt-3 text-xs font-black ${notificationsEnabled ? "text-lagoon" : "text-slate-500"}`}>
                  {notificationsEnabled ? "Warning alerts are ON" : "Warning alerts are OFF"}
                </p>
                <div className="mt-3 rounded-xl bg-white p-3 text-xs leading-5 text-slate-600">
                  <p className="font-black text-navy">{getBrowserPermissionLabel(browserPermission)}</p>
                  <p className="mt-1">Browser notifications need permission from Chrome or Edge before they can appear outside the webpage.</p>
                </div>
                <button
                  type="button"
                  onClick={testWarningAlert}
                  disabled={!notificationsEnabled}
                  className="mt-4 rounded-full bg-navy px-4 py-2 text-xs font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                >
                  Test warning popup
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </aside>

      <header className="sticky top-0 z-[1200] border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-xs font-black text-white">ATI</div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-lagoon">Quy Nhon</p>
              <p className="text-sm font-black text-navy">Traffic Intelligence</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSettingsOpen((value) => !value)}
            className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-black text-navy"
          >
            <CivicIcon name="settings" className="h-4 w-4" /> Settings
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
              <CivicIcon name={link.icon} className="h-4 w-4" /> {link.label}
            </Link>
          ))}
        </div>
        {settingsOpen ? (
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black text-navy">Warning alerts</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Dashboard alerts, browser popups, and AI voice alerts.</p>
              </div>
              <button
                type="button"
                onClick={toggleNotifications}
                className={`relative h-8 w-14 rounded-full transition ${notificationsEnabled ? "bg-lagoon" : "bg-slate-300"}`}
                aria-pressed={notificationsEnabled}
              >
                <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${notificationsEnabled ? "left-7" : "left-1"}`} />
              </button>
            </div>
            <p className="mt-3 text-xs font-black text-slate-600">{getBrowserPermissionLabel(browserPermission)}</p>
            <button
              type="button"
              onClick={testWarningAlert}
              disabled={!notificationsEnabled}
              className="mt-4 rounded-full bg-navy px-4 py-2 text-xs font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              Test warning popup
            </button>
          </div>
        ) : null}
      </header>
    </>
  );
}
