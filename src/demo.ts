export type DemoNote = {
  id: string;
  time: number;
  text: string;
};

/** Seconds, to the hundredth. `12.34` means twelve seconds and 34 hundredths. */
export function formatElapsed(seconds: number): string {
  const hundredths = Math.max(0, Math.round(seconds * 100));
  const whole = Math.floor(hundredths / 100);
  const frac = hundredths % 100;
  return `${whole}.${frac.toString().padStart(2, '0')}`;
}

export function formatNotes(notes: DemoNote[]): string {
  return notes.map((note) => `${formatElapsed(note.time)}\t${note.text}`).join('\n');
}

export function notesKey(boardId: string): string {
  return `spark:demo-notes:${boardId}`;
}
