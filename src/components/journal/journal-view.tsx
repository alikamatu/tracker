"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Button,
  Chip,
  EmptyState,
  MoodDots,
  Sheet,
  TextAreaField,
  Toast,
} from "../ui/primitives";
import {
  DownloadIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../svg/icons";
import { addNote, deleteNote, editNote } from "../../actions";
import { parseDateString } from "../../lib/dates";

interface JournalNoteItem {
  _id: string;
  targetType: "goal" | "habit" | "day" | "week" | "pillar";
  targetId: string;
  date: string;
  week: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  parentLabel: string;
  parentHref: string;
  pillarSlug: string;
  pillarName: string;
  createdAt: string;
}

export function JournalView({
  notes,
  pillars,
}: {
  notes: JournalNoteItem[];
  pillars: Array<{ _id: string; slug: string; name: string }>;
}) {
  const [, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [selectedPillar, setSelectedPillar] = useState<string>("all");
  const [editingNote, setEditingNote] = useState<JournalNoteItem | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editMood, setEditMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>(
    undefined
  );
  const [newNoteOpen, setNewNoteOpen] = useState(false);
  const [newBody, setNewBody] = useState("");
  const [newMood, setNewMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>(
    undefined
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedPillar !== "all" && n.pillarSlug !== selectedPillar) {
        return false;
      }
      if (q) {
        const hay = `${n.body} ${n.parentLabel} ${n.pillarName} ${n.date}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [notes, search, selectedPillar]);

  const groupedByMonth = useMemo(() => {
    const groups: Array<{ monthLabel: string; items: JournalNoteItem[] }> = [];
    const map = new Map<string, JournalNoteItem[]>();

    for (const n of filteredNotes) {
      const dt = parseDateString(n.date);
      const monthLabel = new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(dt);
      const arr = map.get(monthLabel) ?? [];
      arr.push(n);
      map.set(monthLabel, arr);
    }

    for (const [monthLabel, items] of map.entries()) {
      groups.push({ monthLabel, items });
    }
    return groups;
  }, [filteredNotes]);

  const handleExportMarkdown = () => {
    const lines: string[] = ["# Foundation — Journal", ""];
    for (const group of groupedByMonth) {
      lines.push(`## ${group.monthLabel}`, "");
      for (const n of group.items) {
        const moodStr = n.mood ? ` · Mood ${n.mood}/5` : "";
        lines.push(`### ${n.date} — ${n.parentLabel}${moodStr}`);
        lines.push("");
        lines.push(n.body);
        lines.push("");
      }
    }
    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundation-journal.md";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported Markdown");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote || !editBody.trim()) return;
    const id = editingNote._id;
    const body = editBody.trim();
    const mood = editMood;
    setEditingNote(null);
    startTransition(async () => {
      const res = await editNote(id, body, mood);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleDelete = (id: string) => {
    setEditingNote(null);
    startTransition(async () => {
      const res = await deleteNote(id);
      if (res.ok) showToast("Deleted");
      else if (res.error) showToast(res.error);
    });
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBody.trim()) return;
    const body = newBody.trim();
    const mood = newMood;
    setNewBody("");
    setNewMood(undefined);
    setNewNoteOpen(false);
    startTransition(async () => {
      const res = await addNote({
        targetType: "day",
        body,
        mood,
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-12">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 animate-page">
        <h1 className="text-display">Journal</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleExportMarkdown}>
            <DownloadIcon size={17} />
            Export Markdown
          </Button>
          <Button onClick={() => setNewNoteOpen(true)}>
            <PlusIcon size={17} />
            Add note
          </Button>
        </div>
      </header>

      {/* Search Field (pill) & Filter Chips by Pillar */}
      <section
        aria-label="Search and filter"
        className="space-y-4 animate-stagger"
        style={{ "--stagger": 1 } as React.CSSProperties}
      >
        <div className="relative flex items-center">
          <span
            className="absolute left-5 pointer-events-none"
            style={{ color: "var(--text-3)" }}
          >
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className="w-full h-[48px] pl-12 pr-5 r-pill surface text-body placeholder:text-[var(--text-3)] border-0"
            style={{ color: "var(--text)" }}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Chip
            active={selectedPillar === "all"}
            onClick={() => setSelectedPillar("all")}
          >
            All
          </Chip>
          {pillars.map((p) => (
            <Chip
              key={p._id}
              active={selectedPillar === p.slug}
              onClick={() => setSelectedPillar(p.slug)}
            >
              {p.name}
            </Chip>
          ))}
        </div>
      </section>

      {/* Chronological Notes Grouped by Month */}
      {groupedByMonth.length === 0 ? (
        <EmptyState
          message="No notes match your view."
          actionLabel="Add note"
          onAction={() => setNewNoteOpen(true)}
        />
      ) : (
        <div className="space-y-12">
          {groupedByMonth.map((group) => (
            <section key={group.monthLabel} className="space-y-4">
              <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
                {group.monthLabel}
              </h2>
              <ul className="space-y-3">
                {group.items.map((note, idx) => (
                  <li
                    key={note._id}
                    style={{ "--stagger": idx + 2 } as React.CSSProperties}
                    className="r-md surface p-6 space-y-3 animate-stagger"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-caption tabular-nums">
                        <span style={{ color: "var(--text-2)" }}>
                          {note.date}
                        </span>
                        <span style={{ color: "var(--text-3)" }}>·</span>
                        <Link
                          href={note.parentHref}
                          className="hover:underline underline-offset-4"
                          style={{ color: "var(--text-2)" }}
                        >
                          {note.parentLabel}
                        </Link>
                      </div>
                      <div className="flex items-center gap-3">
                        <MoodDots value={note.mood} readonly />
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNote(note);
                            setEditBody(note.body);
                            setEditMood(note.mood);
                          }}
                          className="text-caption cursor-pointer hover:underline"
                          style={{ color: "var(--text-3)" }}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                    <p className="text-body note-prose whitespace-pre-wrap">
                      {note.body}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* New Note Sheet */}
      <Sheet
        open={newNoteOpen}
        onClose={() => setNewNoteOpen(false)}
        title="Add note"
      >
        <form onSubmit={handleCreateNote} className="space-y-5">
          <TextAreaField
            label="Note"
            rows={4}
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder="A line about today"
            maxLength={2000}
          />
          <div className="flex items-center justify-between">
            <MoodDots value={newMood} onChange={setNewMood} />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setNewNoteOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!newBody.trim()}>
                Add note
              </Button>
            </div>
          </div>
        </form>
      </Sheet>

      {/* Edit Note Sheet */}
      <Sheet
        open={Boolean(editingNote)}
        onClose={() => setEditingNote(null)}
        title="Edit note"
      >
        {editingNote && (
          <form onSubmit={handleSaveEdit} className="space-y-5">
            <TextAreaField
              label="Note"
              rows={5}
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              maxLength={2000}
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MoodDots value={editMood} onChange={setEditMood} />
                <button
                  type="button"
                  onClick={() => handleDelete(editingNote._id)}
                  aria-label="Delete note"
                  className="p-2 r-pill surface inline-flex items-center justify-center pressable cursor-pointer"
                  style={{ color: "var(--text-2)" }}
                >
                  <TrashIcon size={18} />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditingNote(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={!editBody.trim()}>
                  Save
                </Button>
              </div>
            </div>
          </form>
        )}
      </Sheet>

      <Toast message={toast} />
    </div>
  );
}
