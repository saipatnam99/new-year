type NoteEvent = {
  start: number;
  duration: number;
  frequency: number;
  pan: number;
};

export const musicStyles = ["flute-piano", "gentle-piano", "starlight-bells"] as const;
export type MusicStyle = (typeof musicStyles)[number];

export function createCelebrationTrack(style: MusicStyle = "flute-piano") {
  const sampleRate = 22050;
  const tempo = 82;
  const beat = 60 / tempo;
  const eighth = beat / 2;
  const bar = beat * 4;
  const bars = 8;
  const seconds = bar * bars;
  const frameCount = Math.ceil(sampleRate * seconds);
  const bytes = new ArrayBuffer(44 + frameCount * 4);
  const view = new DataView(bytes);
  const write = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };

  write(0, "RIFF");
  view.setUint32(4, 36 + frameCount * 4, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, frameCount * 4, true);

  const chords = [
    [130.81, 164.81, 196],
    [110, 130.81, 164.81],
    [87.31, 110, 130.81],
    [98, 123.47, 146.83],
  ];
  const bassNotes = [65.41, 55, 43.65, 49];
  const flutePhrases = [
    [659.25, 0, 783.99, 880, 783.99, 0, 659.25, 587.33],
    [523.25, 0, 659.25, 783.99, 659.25, 0, 523.25, 440],
    [440, 0, 523.25, 587.33, 523.25, 0, 440, 392],
    [493.88, 0, 587.33, 659.25, 587.33, 0, 493.88, 392],
    [783.99, 0, 659.25, 783.99, 1046.5, 0, 783.99, 659.25],
    [880, 0, 783.99, 659.25, 523.25, 0, 659.25, 523.25],
    [698.46, 0, 880, 1046.5, 880, 0, 783.99, 698.46],
    [783.99, 0, 987.77, 1174.66, 987.77, 0, 783.99, 587.33],
  ];
  const pianoEvents: NoteEvent[] = [];
  const fluteEvents: NoteEvent[] = [];

  for (let barIndex = 0; barIndex < bars; barIndex += 1) {
    const chord = chords[barIndex % chords.length];
    const arpeggio = [
      chord[0] * 2,
      chord[2] * 2,
      chord[1] * 2,
      chord[2] * 2,
      chord[0] * 4,
      chord[2] * 2,
      chord[1] * 2,
      chord[2] * 2,
    ];
    const phrase = flutePhrases[barIndex];

    for (let step = 0; step < 8; step += 1) {
      const start = barIndex * bar + step * eighth;
      pianoEvents.push({
        start,
        duration: eighth * 1.25,
        frequency: arpeggio[step],
        pan: step % 2 === 0 ? -0.22 : 0.22,
      });
      if (phrase[step]) {
        fluteEvents.push({
          start,
          duration: eighth * (style === "starlight-bells" ? 1.7 : 0.94),
          frequency: phrase[step],
          pan: 0,
        });
      }
    }
  }

  let pianoIndex = 0;
  let fluteIndex = 0;

  for (let frame = 0; frame < frameCount; frame += 1) {
    const time = frame / sampleRate;
    const barIndex = Math.min(bars - 1, Math.floor(time / bar));
    const chord = chords[barIndex % chords.length];
    const barTime = time - barIndex * bar;
    const chordFade = Math.min(1, barTime / 0.18);
    const pad = chord.reduce(
      (sum, frequency, index) =>
        sum +
        Math.sin(2 * Math.PI * frequency * time + index * 0.09) *
          (index === 0 ? 0.045 : 0.032),
      0,
    ) * chordFade;
    const bass = Math.sin(2 * Math.PI * bassNotes[barIndex % bassNotes.length] * time) * 0.075 * chordFade;

    while (pianoIndex < pianoEvents.length - 1 && time >= pianoEvents[pianoIndex + 1].start) {
      pianoIndex += 1;
    }
    let left = pad + bass;
    let right = pad + bass;
    for (let index = Math.max(0, pianoIndex - 1); index <= pianoIndex; index += 1) {
      const note = pianoEvents[index];
      const age = time - note.start;
      if (age < 0 || age >= note.duration) continue;
      const envelope = (1 - Math.exp(-age * 80)) * Math.exp(-age * 3.5);
      const phase = 2 * Math.PI * note.frequency * age;
      const piano =
        (Math.sin(phase) +
          Math.sin(phase * 2.01) * 0.28 +
          Math.sin(phase * 3.9) * 0.1) *
        envelope *
        (style === "starlight-bells" ? 0.065 : style === "gentle-piano" ? 0.12 : 0.095);
      left += piano * (1 - note.pan);
      right += piano * (1 + note.pan);
    }

    while (fluteIndex < fluteEvents.length - 1 && time >= fluteEvents[fluteIndex + 1].start) {
      fluteIndex += 1;
    }
    const fluteNote = fluteEvents[fluteIndex];
    const fluteAge = time - fluteNote.start;
    if (fluteAge >= 0 && fluteAge < fluteNote.duration) {
      const phase = 2 * Math.PI * fluteNote.frequency * fluteAge;
      if (style === "flute-piano") {
        const attack = Math.min(1, fluteAge / 0.055);
        const release = Math.min(1, (fluteNote.duration - fluteAge) / 0.12);
        const vibrato = Math.sin(2 * Math.PI * 5.2 * fluteAge) * 0.035;
        const flutePhase = phase + vibrato;
        const flute =
          (Math.sin(flutePhase) +
            Math.sin(flutePhase * 2) * 0.16 +
            Math.sin(flutePhase * 3) * 0.035) *
          attack *
          release *
          0.17;
        left += flute;
        right += flute;
      } else if (style === "gentle-piano") {
        const envelope = (1 - Math.exp(-fluteAge * 90)) * Math.exp(-fluteAge * 2.8);
        const pianoLead =
          (Math.sin(phase) +
            Math.sin(phase * 2) * 0.34 +
            Math.sin(phase * 3.8) * 0.12) *
          envelope *
          0.13;
        left += pianoLead;
        right += pianoLead;
      } else {
        const envelope =
          (1 - Math.exp(-fluteAge * 90)) *
          Math.exp(-fluteAge * 2.5) *
          Math.min(1, (fluteNote.duration - fluteAge) / 0.13);
        const bell =
          (Math.sin(phase) +
            Math.sin(phase * 2.76) * 0.4 +
            Math.sin(phase * 5.4) * 0.16) *
          envelope *
          0.12;
        left += bell;
        right += bell;
      }
    }

    const fadeIn = Math.min(1, time / 0.35);
    const fadeOut = Math.min(1, (seconds - time) / 0.35);
    const master = fadeIn * fadeOut * 0.72;
    view.setInt16(44 + frame * 4, Math.max(-1, Math.min(1, left * master)) * 32767, true);
    view.setInt16(46 + frame * 4, Math.max(-1, Math.min(1, right * master)) * 32767, true);
  }

  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}
