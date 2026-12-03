import { useState } from "react";
import { useLanguage } from "@/contexts/I18nContext";
import { Language } from "@/i18n/translations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Printer,
  ArrowLeft,
  Home,
  Calendar,
  ClipboardList,
  BarChart3,
  Users,
  LogIn,
  Shield,
  Check,
  X,
  Lock,
  Pencil,
  Trash2,
  Search,
  Download,
  KeyRound,
  Settings,
  LifeBuoy,
  BookOpen,
  Building2,
  MapPin,
  Zap,
  Crown,
  Bell,
  Keyboard,
  UserCircle,
  Upload,
  Archive,
  FileOutput,
  Link2,
  CalendarClock,
} from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getStaffGuideContent } from "@/lib/staff-guide.functions";
import type { GuideContentData } from "@/lib/staff-guide-types";

const guideIcons: Record<string, React.ReactNode> = {
  Archive: <Archive className="h-6 w-6" />,
  BarChart3: <BarChart3 className="h-6 w-6" />,
  Building2: <Building2 className="h-6 w-6" />,
  Calendar: <Calendar className="h-6 w-6" />,
  CalendarClock: <CalendarClock className="h-6 w-6" />,
  ClipboardList: <ClipboardList className="h-6 w-6" />,
  Crown: <Crown className="h-6 w-6" />,
  FileOutput: <FileOutput className="h-6 w-6" />,
  Home: <Home className="h-6 w-6" />,
  LifeBuoy: <LifeBuoy className="h-6 w-6" />,
  Link2: <Link2 className="h-6 w-6" />,
  LogIn: <LogIn className="h-6 w-6" />,
  Settings: <Settings className="h-6 w-6" />,
  Shield: <Shield className="h-6 w-6" />,
  UserCircle: <UserCircle className="h-6 w-6" />,
  Zap: <Zap className="h-6 w-6" />,
};


/* ─── Visual Mockup Components ─── */

const MockupLogin = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 max-w-xs mx-auto print:bg-white">
    <div className="flex gap-2 border-b pb-2">
      <span className="text-xs font-medium px-3 py-1 rounded bg-primary/10 text-primary">
        Log in
      </span>
      <span className="text-xs font-medium px-3 py-1 rounded text-muted-foreground">
        Sign up
      </span>
    </div>
    <div className="space-y-2">
      <div className="text-xs text-muted-foreground">Email</div>
      <div className="h-8 rounded border bg-background px-2 flex items-center text-xs text-muted-foreground">
        user@example.com
      </div>
      <div className="text-xs text-muted-foreground">Password</div>
      <div className="h-8 rounded border bg-background px-2 flex items-center text-xs text-muted-foreground">
        ••••••••
      </div>
    </div>
    <div className="h-8 rounded bg-primary flex items-center justify-center text-xs text-primary-foreground font-medium">
      Log in
    </div>
    <div className="text-[10px] text-center text-muted-foreground underline">
      Forgot password?
    </div>
  </div>
);

const MockupOverview = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="grid grid-cols-4 gap-2">
      {[
        { label: "Today", value: "5", icon: "📅" },
        { label: "Pending", value: "3", icon: "⏳" },
        { label: "Guests", value: "24", icon: "👥" },
        { label: "Arrived", value: "2/5", icon: "✅" },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="text-center p-2 rounded bg-background border"
        >
          <div className="text-sm">{kpi.icon}</div>
          <div className="font-bold text-sm">{kpi.value}</div>
          <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
        </div>
      ))}
    </div>
    <div className="grid grid-cols-4 gap-2">
      {[
        { label: "Week revenue", value: "2 450 €", trend: "+12%" },
        { label: "Reservations", value: "18", trend: "+5%" },
        { label: "Guests", value: "156", trend: "+8%" },
        { label: "Utilization", value: "72%", trend: "" },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="text-center p-2 rounded bg-background border"
        >
          <div className="font-bold text-sm">{kpi.value}</div>
          <div className="text-[10px] text-muted-foreground">{kpi.label}</div>
          {kpi.trend && (
            <div className="text-[10px] text-success">{kpi.trend}</div>
          )}
        </div>
      ))}
    </div>
    <div className="h-16 rounded bg-background border p-2">
      <div className="text-[10px] text-muted-foreground mb-1">
        Weekly revenue trend
      </div>
      <div className="flex items-end gap-1 h-8">
        {[40, 65, 80, 50, 70, 30, 90].map((h, i) => (
          <div
            key={i}
            className="flex-1 bg-primary/20 rounded-t"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  </div>
);

const MockupCalendar = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex items-center justify-between">
      <span className="text-xs">← Mar 3 – Mar 9, 2026 →</span>
      <div className="flex gap-1">
        <span className="text-[10px] px-2 py-0.5 rounded bg-primary/10 text-primary border">
          Restaurant
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded border">Venue</span>
        <span className="text-[10px] px-2 py-0.5 rounded border">Hotel</span>
      </div>
    </div>
    <div className="grid grid-cols-7 gap-1 text-[10px]">
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
        <div key={d} className="text-center font-medium text-muted-foreground">
          {d}
        </div>
      ))}
      {Array.from({ length: 7 }).map((_, day) => (
        <div key={day} className="space-y-0.5">
          {["Restaurant", "Venue Hall", "Room 1"].map((room, ri) => (
            <div
              key={ri}
              className={`text-[9px] px-1 py-0.5 rounded flex items-center gap-1 ${
                ri === 1 && day === 2
                  ? "bg-destructive/10 text-destructive"
                  : ri === 2 && day === 5
                    ? "bg-muted text-muted-foreground"
                    : "bg-success/10 text-success"
              }`}
            >
              {ri === 1 && day === 2 ? (
                <X className="h-2 w-2" />
              ) : ri === 2 && day === 5 ? (
                <Lock className="h-2 w-2" />
              ) : (
                <Check className="h-2 w-2" />
              )}
              {room}
            </div>
          ))}
        </div>
      ))}
    </div>
    <div className="flex gap-3 text-[10px] justify-center text-muted-foreground">
      <span className="flex items-center gap-1">
        <Check className="h-3 w-3 text-success" /> Available
      </span>
      <span className="flex items-center gap-1">
        <X className="h-3 w-3 text-destructive" /> Full
      </span>
      <span className="flex items-center gap-1">
        <Lock className="h-3 w-3" /> Blocked
      </span>
    </div>
  </div>
);

const MockupReservations = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex gap-2 items-center">
      <div className="flex-1 h-8 rounded border bg-background px-2 flex items-center gap-1 text-xs text-muted-foreground">
        <Search className="h-3 w-3" /> Search by name, email...
      </div>
      <div className="h-8 rounded bg-primary px-3 flex items-center text-xs text-primary-foreground">
        + New Reservation
      </div>
    </div>
    <div className="flex gap-1 text-[10px] flex-wrap">
      <span className="px-2 py-1 rounded bg-primary text-primary-foreground">
        All 23
      </span>
      <span className="px-2 py-1 rounded border text-warning">Pending 8</span>
      <span className="px-2 py-1 rounded border text-success">
        Confirmed 12
      </span>
      <span className="px-2 py-1 rounded border text-destructive">
        Cancelled 3
      </span>
      <span className="ml-auto px-2 py-1 rounded border bg-info/10 text-info font-medium">
        📅 Today
      </span>
    </div>
    <div className="space-y-1">
      {[
        {
          date: "03.03",
          guest: "John D.",
          type: "Hotel",
          status: "Confirmed",
          statusColor: "bg-success/10 text-success",
          used: true,
          invoiced: false,
        },
        {
          date: "03.03",
          guest: "Lisa K.",
          type: "Restaurant",
          status: "Confirmed",
          statusColor: "bg-success/10 text-success",
          used: true,
          invoiced: true,
        },
        {
          date: "03.03",
          guest: "Karl P.",
          type: "Venue",
          status: "Pending",
          statusColor: "bg-warning/10 text-warning",
          used: false,
          invoiced: false,
        },
      ].map((r, i) => (
        <div
          key={i}
          className="grid grid-cols-[3rem_1fr_4rem_4.5rem_1.5rem_1.5rem_1rem] gap-1 items-center text-[10px] p-2 rounded bg-background border"
        >
          <span className="text-muted-foreground">{r.date}</span>
          <span className="font-medium">{r.guest}</span>
          <span>{r.type}</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] text-center ${r.statusColor}`}
          >
            {r.status}
          </span>
          <div
            className={`w-3.5 h-3.5 rounded border ${r.used ? "bg-primary border-primary" : "border-muted-foreground"} flex items-center justify-center`}
          >
            {r.used && (
              <Check className="h-2.5 w-2.5 text-primary-foreground" />
            )}
          </div>
          <div
            className={`w-3.5 h-3.5 rounded border ${r.invoiced ? "bg-primary border-primary" : "border-muted-foreground"} flex items-center justify-center`}
          >
            {r.invoiced && (
              <Check className="h-2.5 w-2.5 text-primary-foreground" />
            )}
          </div>
          <Pencil className="h-3 w-3 text-muted-foreground" />
        </div>
      ))}
    </div>
  </div>
);

const MockupReports = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex gap-2 items-center text-[10px]">
      <span className="px-2 py-1 rounded border">Weekly report</span>
      <span className="px-2 py-1 rounded border">Mar 3 – 9, 2026</span>
      <span className="ml-auto flex items-center gap-1 px-2 py-1 rounded border">
        <Download className="h-3 w-3" /> CSV
      </span>
      <span className="flex items-center gap-1 px-2 py-1 rounded border">
        <Printer className="h-3 w-3" /> Print
      </span>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {[
        { label: "INVOICED", value: "1 200 €", color: "text-foreground" },
        { label: "NOT INVOICED", value: "3 800 €", color: "text-warning" },
        { label: "TOTAL", value: "5 000 €", color: "text-foreground" },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="p-2 rounded bg-background border text-center"
        >
          <div className="text-[9px] text-muted-foreground">{kpi.label}</div>
          <div className={`font-bold text-sm ${kpi.color}`}>{kpi.value}</div>
        </div>
      ))}
    </div>
  </div>
);

const MockupResources = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex justify-end">
      <div className="h-7 rounded bg-primary px-3 flex items-center text-xs text-primary-foreground">
        + Add resource
      </div>
    </div>
    <div className="space-y-1 text-[10px]">
      {[
        {
          name: "Restaurant Sigrid",
          type: "Restaurant",
          cap: "60",
          active: true,
        },
        { name: "Grand Hall", type: "Venue", cap: "180", active: true },
        { name: "Room 1", type: "Hotel", cap: "2", active: true },
      ].map((r, i) => (
        <div
          key={i}
          className="grid grid-cols-5 gap-1 p-1.5 rounded bg-background border items-center"
        >
          <span className="font-medium">{r.name}</span>
          <span>{r.type}</span>
          <span>{r.cap}</span>
          <span className="px-1.5 py-0.5 rounded bg-success/10 text-success text-[9px] w-fit">
            Active
          </span>
          <span className="flex gap-1">
            <Pencil className="h-3 w-3 text-muted-foreground" />
            <Trash2 className="h-3 w-3 text-muted-foreground" />
          </span>
        </div>
      ))}
    </div>
  </div>
);

const MockupSettings = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="space-y-2 text-[10px]">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <div className="text-muted-foreground">Business name</div>
          <div className="h-7 rounded border bg-background px-2 flex items-center">
            My Business
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-muted-foreground">Email</div>
          <div className="h-7 rounded border bg-background px-2 flex items-center">
            info@business.com
          </div>
        </div>
      </div>
      <div className="text-muted-foreground mt-2">Brand Colors</div>
      <div className="flex gap-2">
        <div className="w-8 h-8 rounded bg-primary border" />
        <div className="w-8 h-8 rounded bg-secondary border" />
        <div className="w-8 h-8 rounded bg-accent border" />
      </div>
    </div>
  </div>
);

const MockupAdmin = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="text-xs font-medium text-muted-foreground">Users</div>
    <div className="space-y-1">
      {[
        { name: "Admin User", role: "admin", approved: true },
        { name: "Staff User", role: "staff", approved: true },
        { name: "New User", role: "staff", approved: false },
      ].map((u, i) => (
        <div
          key={i}
          className="flex items-center gap-2 text-[10px] p-1.5 rounded bg-background border"
        >
          <span className="flex-1 font-medium">{u.name}</span>
          <span className="px-1.5 py-0.5 rounded border text-[9px]">
            {u.role}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] ${u.approved ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}
          >
            {u.approved ? "Approved" : "Pending"}
          </span>
          <KeyRound className="h-3 w-3 text-muted-foreground" />
          <Trash2 className="h-3 w-3 text-muted-foreground" />
        </div>
      ))}
    </div>
  </div>
);

const MockupSupport = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex items-center gap-2 text-xs">
      <LifeBuoy className="h-4 w-4 text-primary" />
      <span className="font-medium">Support</span>
    </div>
    <div className="space-y-2 text-[10px]">
      <div className="p-2 rounded bg-background border">
        <div className="font-medium mb-1">All plans: AI Chatbot</div>
        <div className="text-muted-foreground">
          MimmoAid (💬) provides instant self-service help, quick guides, and
          AI-powered answers.
        </div>
      </div>
      <div className="p-2 rounded bg-accent/10 border border-accent/20">
        <div className="font-medium mb-1 text-accent">
          Business plan: Priority Support
        </div>
        <div className="text-muted-foreground">
          Submit tickets to admins with guaranteed 24-hour response. Track
          request status in real time.
        </div>
      </div>
    </div>
  </div>
);

const MockupMultisite = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex items-center gap-2 text-xs font-medium">
      <Building2 className="h-4 w-4 text-primary" />
      <span>Sites</span>
      <span className="ml-auto text-[10px] px-2 py-0.5 rounded bg-primary text-primary-foreground">
        Business
      </span>
    </div>
    <div className="space-y-1">
      {[
        {
          name: "Wiurila Manor",
          type: "Venue",
          location: "Halikko",
          active: true,
        },
        {
          name: "Gasthaus Wiurila",
          type: "Hotel",
          location: "Halikko",
          active: true,
        },
        {
          name: "Restaurant Sigrid",
          type: "Restaurant",
          location: "Salo",
          active: false,
        },
      ].map((s, i) => (
        <div
          key={i}
          className="flex items-center gap-2 text-[10px] p-1.5 rounded bg-background border"
        >
          <Building2 className="h-3 w-3 text-muted-foreground" />
          <span className="flex-1 font-medium">{s.name}</span>
          <span className="px-1.5 py-0.5 rounded border text-[9px]">
            {s.type}
          </span>
          <span className="flex items-center gap-0.5 text-muted-foreground">
            <MapPin className="h-2.5 w-2.5" />
            {s.location}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] ${s.active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}
          >
            {s.active ? "Active" : "Draft"}
          </span>
        </div>
      ))}
    </div>
    <div className="flex gap-2 text-[10px]">
      <div className="flex-1 p-2 rounded bg-background border text-center">
        <div className="text-muted-foreground">Sidebar</div>
        <div className="mt-1 flex flex-col gap-0.5">
          <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[9px]">
            All Sites
          </span>
          <span className="px-1.5 py-0.5 rounded border text-[9px]">
            Wiurila Manor
          </span>
          <span className="px-1.5 py-0.5 rounded border text-[9px]">
            Gasthaus
          </span>
        </div>
      </div>
      <div className="flex-1 p-2 rounded bg-background border text-center">
        <div className="text-muted-foreground">Site settings</div>
        <div className="mt-1 space-y-0.5 text-[9px] text-left px-1">
          <div>✓ Own opening hours</div>
          <div>✓ Own resources</div>
          <div>✓ Own email templates</div>
          <div>✓ Site-specific staff</div>
          <div>✓ Own branding & colors</div>
        </div>
      </div>
    </div>
  </div>
);

const MockupProfile = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white max-w-xs mx-auto">
    <div className="flex items-center gap-2 text-xs font-medium">
      <UserCircle className="h-4 w-4 text-primary" />
      <span>Profile Settings</span>
    </div>
    <div className="flex items-center gap-3">
      <div className="h-14 w-14 rounded-full bg-primary/10 border-2 border-border flex items-center justify-center text-sm font-bold text-primary">
        JD
      </div>
      <div className="space-y-1">
        <div className="h-6 rounded border bg-background px-2 flex items-center text-[10px]">
          <Upload className="h-2.5 w-2.5 mr-1 text-muted-foreground" /> Upload
          photo
        </div>
        <div className="text-[9px] text-muted-foreground">
          JPG, PNG or WebP. Max 2MB.
        </div>
      </div>
    </div>
    <div className="space-y-1.5 text-[10px]">
      <div className="text-muted-foreground">Display Name</div>
      <div className="h-7 rounded border bg-background px-2 flex items-center">
        John Doe
      </div>
      <div className="text-muted-foreground mt-1">Email</div>
      <div className="h-7 rounded border bg-muted px-2 flex items-center text-muted-foreground">
        john@example.com
      </div>
    </div>
    <div className="h-7 rounded bg-primary flex items-center justify-center text-[10px] text-primary-foreground font-medium">
      Save Changes
    </div>
  </div>
);

const MockupOffers = () => (
  <div className="border rounded-lg p-4 bg-muted/30 space-y-3 print:bg-white">
    <div className="flex items-center justify-between">
      <div className="text-xs font-medium flex items-center gap-1">
        <FileOutput className="h-3.5 w-3.5 text-primary" /> Offers
      </div>
      <div className="h-6 px-2 rounded bg-primary flex items-center text-[10px] text-primary-foreground">
        + New Offer
      </div>
    </div>
    <div className="space-y-1.5">
      {[
        { guest: "Maria S.", date: "15 May", status: "Draft", linked: 2 },
        { guest: "John D.", date: "22 May", status: "Sent", linked: 3 },
      ].map((o) => (
        <div
          key={o.guest}
          className="flex items-center justify-between p-2 rounded border bg-background text-[10px]"
        >
          <div>
            <span className="font-medium">{o.guest}</span> · {o.date}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5">
              <Link2 className="h-2.5 w-2.5" />
              {o.linked}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded ${o.status === "Sent" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}
            >
              {o.status}
            </span>
          </div>
        </div>
      ))}
    </div>
    <div className="text-[9px] text-muted-foreground text-center">
      Mark linked reservations as used / invoiced together
    </div>
  </div>
);

const mockupComponents: Record<string, React.ReactNode> = {
  login: <MockupLogin />,
  overview: <MockupOverview />,
  calendar: <MockupCalendar />,
  reservations: <MockupReservations />,
  reports: <MockupReports />,
  resources: <MockupResources />,
  settings: <MockupSettings />,
  admin: <MockupAdmin />,
  support: <MockupSupport />,
  multisite: <MockupMultisite />,
  profile: <MockupProfile />,
  offers: <MockupOffers />,
};

/* ─── Tier Overview Component ─── */

const TierOverviewCard = ({
  tierOverview,
}: {
  tierOverview: GuideContentData["tierOverview"];
}) => {
  const tierIcons = [
    <Zap className="h-5 w-5" />,
    <Crown className="h-5 w-5" />,
    <Building2 className="h-5 w-5" />,
  ];

  return (
    <Card className="print:shadow-none print:border print:break-inside-avoid mb-8 print:mb-6 border-primary/20 bg-primary/5">
      <CardHeader className="pb-3 print:pb-2">
        <CardTitle className="text-xl font-serif print:text-lg">
          {tierOverview.heading}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 print:grid-cols-3">
          {tierOverview.tiers.map((tier, idx) => (
            <div
              key={tier.name}
              className="rounded-xl border bg-card p-4 print:p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-primary print:text-black">
                  {tierIcons[idx]}
                </span>
                <h3 className="font-semibold text-sm">{tier.name}</h3>
                <span className="ml-auto text-xs font-medium text-muted-foreground">
                  {tier.price}
                </span>
              </div>
              <ul className="space-y-1">
                {tier.features.map((f, fi) => (
                  <li
                    key={fi}
                    className="flex items-start gap-1.5 text-xs text-foreground/80"
                  >
                    <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 print:text-black" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

/* ─── Guide Content ─── */


/* ─── Main Component ─── */

const StaffGuide = () => {
  const { language } = useLanguage();
  const [guideLang, setGuideLang] = useState<Language>(language);
  const fetchGuide = useServerFn(getStaffGuideContent);
  const { data: content, isError } = useQuery({
    queryKey: ["staff-guide", guideLang],
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Not signed in");
      return fetchGuide({
        data: { lang: guideLang },
        headers: { Authorization: `Bearer ${token}` },
      });
    },
  });

  const handlePrint = () => {
    window.print();
  };

  if (!content) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        {isError ? (
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              {language === "fi"
                ? "Opasta ei voitu ladata."
                : language === "sv"
                  ? "Guiden kunde inte laddas."
                  : "The guide could not be loaded."}
            </p>
            <Link to="/dashboard">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>
        ) : (
          <div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Screen-only header */}
      <header className="print:hidden bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {content.back}
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            {(["fi", "en", "sv"] as Language[]).map((lang) => (
              <Button
                key={lang}
                variant={guideLang === lang ? "default" : "outline"}
                size="sm"
                onClick={() => setGuideLang(lang)}
                className="w-10"
              >
                {lang.toUpperCase()}
              </Button>
            ))}
            <Button onClick={handlePrint} size="sm" className="ml-2">
              <Printer className="h-4 w-4 mr-2" />
              {content.printBtn}
            </Button>
          </div>
        </div>
      </header>

      {/* Guide content */}
      <main className="max-w-4xl mx-auto px-4 py-8 print:py-4 print:px-8 print:max-w-none">
        {/* Title */}
        <div className="text-center mb-10 print:mb-6">
          <h1 className="text-3xl font-serif font-bold text-foreground print:text-2xl">
            {content.title}
          </h1>
          <p className="text-muted-foreground mt-2 print:text-sm">
            {content.subtitle}
          </p>
          <p className="text-xs text-muted-foreground mt-1 print:block hidden">
            {new Date().toLocaleDateString(
              guideLang === "fi"
                ? "fi-FI"
                : guideLang === "sv"
                  ? "sv-SE"
                  : "en-GB",
            )}
          </p>
        </div>

        {/* Tier Overview - first page */}
        <TierOverviewCard tierOverview={content.tierOverview} />

        {/* Sections */}
        <div className="space-y-8 print:space-y-6">
          {content.sections.map((section, idx) => (
            <Card
              key={idx}
              className="print:shadow-none print:border print:break-inside-avoid"
            >
              <CardHeader className="pb-3 print:pb-2">
                <CardTitle className="flex items-center gap-3 text-xl font-serif print:text-lg">
                  <span className="text-primary print:text-black">
                    {guideIcons[section.icon]}
                  </span>
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Mockup illustration */}
                {mockupComponents[section.mockupId] && (
                  <div className="mb-4">
                    {mockupComponents[section.mockupId]}
                  </div>
                )}

                {/* Steps */}
                <ol className="space-y-2 print:space-y-1">
                  {section.steps.map((step, stepIdx) => (
                    <li
                      key={stepIdx}
                      className="flex gap-3 text-sm print:text-xs"
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold print:bg-gray-200 print:text-black">
                        {stepIdx + 1}
                      </span>
                      <span className="text-foreground pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
                {section.tip && (
                  <div className="mt-3 p-3 rounded-md bg-muted text-sm text-muted-foreground print:bg-gray-100 print:text-xs">
                    💡 {section.tip}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer for print */}
        <div className="hidden print:block mt-8 pt-4 border-t text-center text-xs text-gray-500">
          MimmoBook – {content.title} –{" "}
          {new Date().toLocaleDateString(
            guideLang === "fi"
              ? "fi-FI"
              : guideLang === "sv"
                ? "sv-SE"
                : "en-GB",
          )}
        </div>
      </main>
    </div>
  );
};

export default StaffGuide;
