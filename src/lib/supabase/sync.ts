import { createSupabaseBrowserClient } from "./client";
import type {
  ClassSessionRecord,
  SubmissionMode,
  SubjectId,
  TimetableSlot,
  UnitStatus,
} from "@/lib/types";

export interface RemoteUserSnapshot {
  timetable: TimetableSlot[];
  sessions: ClassSessionRecord[];
  unitProgress: Record<string, UnitStatus>;
  customResourceText: Record<string, string>;
}

/**
 * Loads user-scoped rows from Supabase Postgres when signed in via Google OAuth.
 * Returns null if Supabase is unconfigured or tables haven't been migrated yet.
 */
export async function loadRemoteUserData(
  userId: string
): Promise<RemoteUserSnapshot | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  try {
    const [ttRes, sessRes, progRes, notesRes] = await Promise.all([
      supabase.from("timetable_slots").select("*").eq("user_id", userId),
      supabase.from("class_sessions").select("*").eq("user_id", userId),
      supabase.from("unit_progress").select("*").eq("user_id", userId),
      supabase.from("user_resource_notes").select("*").eq("user_id", userId),
    ]);

    if (ttRes.error && sessRes.error && progRes.error) {
      return null;
    }

    const timetable: TimetableSlot[] = (ttRes.data ?? []).map((row) => ({
      id: String(row.id),
      subject: row.subject as SubjectId,
      className: String(row.class_name),
      teacherName: String(row.teacher_name ?? ""),
      dayOfWeek: Number(row.day_of_week),
      startTime: String(row.start_time),
      endTime: String(row.end_time),
      defaultMode: row.default_mode as SubmissionMode,
    }));

    const sessions: ClassSessionRecord[] = (sessRes.data ?? []).map((row) => ({
      id: String(row.id),
      slotId: String(row.slot_id ?? ""),
      subject: row.subject as SubjectId,
      sessionDate: String(row.session_date),
      status: row.status as ClassSessionRecord["status"],
      unitId: row.unit_id ? String(row.unit_id) : undefined,
      skipReason: row.skip_reason ? String(row.skip_reason) : undefined,
    }));

    const unitProgress: Record<string, UnitStatus> = {};
    for (const row of progRes.data ?? []) {
      unitProgress[String(row.unit_id)] = row.status as UnitStatus;
    }

    const customResourceText: Record<string, string> = {};
    for (const row of notesRes.data ?? []) {
      customResourceText[String(row.unit_id)] = String(row.content ?? "");
    }

    return { timetable, sessions, unitProgress, customResourceText };
  } catch {
    return null;
  }
}

export async function syncAddTimetableSlot(
  userId: string,
  slot: Omit<TimetableSlot, "id">
): Promise<string | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("timetable_slots")
    .insert({
      user_id: userId,
      subject: slot.subject,
      class_name: slot.className,
      teacher_name: slot.teacherName,
      day_of_week: slot.dayOfWeek,
      start_time: slot.startTime,
      end_time: slot.endTime,
      default_mode: slot.defaultMode,
    })
    .select("id")
    .single();
  if (error || !data) return null;
  return String(data.id);
}

export async function syncDeleteTimetableSlot(userId: string, slotId: string) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase
    .from("timetable_slots")
    .delete()
    .eq("id", slotId)
    .eq("user_id", userId);
}

export async function syncUnitProgress(
  userId: string,
  unitId: string,
  status: UnitStatus
) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("unit_progress").upsert({
    user_id: userId,
    unit_id: unitId,
    status,
    completed_at: status === "completed" ? new Date().toISOString() : null,
  });
}

export async function syncCustomResourceNote(
  userId: string,
  unitId: string,
  content: string
) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("user_resource_notes").upsert({
    user_id: userId,
    unit_id: unitId,
    content,
    updated_at: new Date().toISOString(),
  });
}

export async function syncClassSession(
  userId: string,
  slotId: string,
  subject: SubjectId,
  sessionDate: string,
  status: ClassSessionRecord["status"],
  extra?: { unitId?: string; skipReason?: string }
) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("class_sessions").upsert(
    {
      user_id: userId,
      slot_id: slotId,
      subject,
      session_date: sessionDate,
      status,
      unit_id: extra?.unitId ?? null,
      skip_reason: extra?.skipReason ?? null,
    },
    { onConflict: "user_id,slot_id,session_date" }
  );
}
