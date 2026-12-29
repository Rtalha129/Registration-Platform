import Link from "next/link";
import {
  ClipboardCheck,
  ExternalLink,
  CheckCircle2,
  Clock,
  Receipt,
  Layers,
  Calendar,
} from "lucide-react";
import { getOrganizerSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatFormResponses, formatTicketPrice } from "@/lib/utils";
import type { CustomField, Registration } from "@/types/models";

export const dynamic = "force-dynamic";

interface ResponseWithEvent extends Registration {
  events: {
    id: string;
    title: string;
    description: string | null;
    custom_fields: CustomField[] | unknown;
    ticket_price: number;
    currency: string;
    created_at: string;
  } | null;
}

async function getMyResponses(email: string): Promise<ResponseWithEvent[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("registrations")
      .select("*, events(id, title, description, custom_fields, ticket_price, currency, created_at)")
      .ilike("attendee_email", email)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user responses:", error);
      return [];
    }

    return (data || []) as unknown as ResponseWithEvent[];
  } catch (err) {
    console.error("My responses fetch error:", err);
    return [];
  }
}

export default async function MyResponsesPage() {
  const session = await getOrganizerSession();
  const responses = session.user ? await getMyResponses(session.user.email) : [];

  return (
    <div className="space-y-8">
      {/* Navigation Tabs: My Events | My Responses */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-[#f4f3ef] hover:bg-white/[0.04] transition-colors"
        >
          <Layers className="w-3.5 h-3.5" />
          My Events
        </Link>
        <Link
          href="/my-responses"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#e07a5f]/15 text-[#f4f3ef] border border-[#e07a5f]/30"
        >
          <ClipboardCheck className="w-3.5 h-3.5 text-[#e07a5f]" />
          My Responses
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-[#e07a5f]">
            {responses.length}
          </span>
        </Link>
      </div>

      {/* Header */}
      <div className="space-y-2 pb-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          <span className="stamp-badge">Submitted Forms Archive</span>
          <span className="font-mono text-[11px] text-zinc-500">
            Account: {session.user?.email}
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#f4f3ef] font-normal tracking-tight">
          My Submitted Responses
        </h1>

        <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
          Review every event form you have filled out using <strong className="text-zinc-200">{session.user?.email}</strong>, along with the answers you submitted and your digital admission pass.
        </p>
      </div>

      {/* Responses List */}
      {responses.length > 0 ? (
        <div className="space-y-5">
          {responses.map((reg) => {
            const event = reg.events;
            const customFields = Array.isArray(event?.custom_fields)
              ? (event.custom_fields as CustomField[])
              : [];
            const answers = formatFormResponses(
              (reg.form_data || {}) as Record<string, any>,
              customFields
            );

            return (
              <div key={reg.id} className="editorial-card p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          reg.payment_status === "paid"
                            ? "default"
                            : reg.payment_status === "free"
                            ? "secondary"
                            : "warning"
                        }
                      >
                        {reg.payment_status === "free"
                          ? "Free RSVP"
                          : `${reg.payment_status.toUpperCase()} · ${
                              event ? formatTicketPrice(event.ticket_price, event.currency) : ""
                            }`}
                      </Badge>
                      {reg.is_checked_in ? (
                        <Badge variant="success">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Checked In
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          <Clock className="w-3 h-3 mr-1" />
                          Registered
                        </Badge>
                      )}
                    </div>

                    <h2 className="font-serif text-xl text-[#f4f3ef] font-normal">
                      {event?.title || "Event no longer available"}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400 font-mono">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#e07a5f]" />
                        Submitted {formatDate(reg.created_at)}
                      </span>
                      <span className="text-zinc-600">·</span>
                      <span>Name: {reg.attendee_name}</span>
                    </div>
                  </div>

                  {event && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link href={`/events/${event.id}/success?token=${reg.check_in_token}`}>
                        <Button size="sm" variant="primary" className="text-xs gap-1.5">
                          <Receipt className="w-3.5 h-3.5" />
                          View Pass & Receipt
                        </Button>
                      </Link>
                      <Link href={`/events/${event.id}`}>
                        <Button size="sm" variant="outline" className="text-xs gap-1.5">
                          <ExternalLink className="w-3.5 h-3.5 text-[#e07a5f]" />
                          Event Form
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Submitted Answers */}
                <div className="space-y-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#e07a5f] block">
                    Your Submitted Information
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-[#0c0d10] border border-white/[0.06]">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                        Full Name
                      </span>
                      <span className="text-xs text-[#f4f3ef] mt-0.5 block">
                        {reg.attendee_name}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#0c0d10] border border-white/[0.06]">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                        Email Address
                      </span>
                      <span className="text-xs text-[#f4f3ef] mt-0.5 block break-all">
                        {reg.attendee_email}
                      </span>
                    </div>

                    {answers.map((item) => (
                      <div
                        key={item.key}
                        className="p-3 rounded-xl bg-[#0c0d10] border border-white/[0.06]"
                      >
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                          {item.label}
                        </span>
                        <span className="text-xs text-[#f4f3ef] mt-0.5 block whitespace-pre-line">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.01]">
          <ClipboardCheck className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
          <h3 className="font-serif text-lg text-[#f4f3ef] font-normal">
            No form responses yet
          </h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
            Whenever you fill out an event form using <strong className="text-zinc-200">{session.user?.email}</strong>, your submitted answers and digital ticket pass will appear right here.
          </p>
          <div className="mt-6">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Layers className="w-3.5 h-3.5 text-[#e07a5f]" />
                Go to My Events
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
