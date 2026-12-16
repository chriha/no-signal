import { SILENCE_SECONDS } from "./silence";

type Place = "corridor" | "record";

/**
 * The ambience: mains hum, air in a long room, and a relay that clicks every
 * 42 seconds. Everything is synthesised, and every change is a slow fade.
 */
class Ambience {
  #context?: AudioContext;
  #master?: GainNode;
  #air?: BiquadFilterNode;
  #hum?: GainNode;
  #static?: GainNode;
  #relay?: ReturnType<typeof setInterval>;
  #place: Place = "corridor";

  /** Browsers only allow sound after a click or key press, so call this from one. */
  start() {
    const context = (this.#context ??= this.#build());
    void context.resume();
    this.#fade(this.#master!.gain, 0.5, 2.5);
    this.#relay ??= setInterval(() => this.click(), SILENCE_SECONDS * 1000);
  }

  stop() {
    if (!this.#context) return;
    clearInterval(this.#relay);
    this.#relay = undefined;
    this.#fade(this.#master!.gain, 0, 0.4);
  }

  enter(place: Place, seconds = 3) {
    this.#place = place;
    if (!this.#context) return;
    this.#fade(this.#air!.frequency, place === "corridor" ? 320 : 170, seconds);
    this.#fade(this.#hum!.gain, place === "corridor" ? 0.09 : 0.16, seconds);
  }

  /** Static on the receiver, from 0 (none) to 1 (between stations). */
  static(level: number) {
    if (this.#context) this.#fade(this.#static!.gain, level * 0.07, 0.15);
  }

  /** Walking towards the light: the room opens up. */
  approach(seconds: number) {
    if (!this.#context) return;
    this.#fade(this.#air!.frequency, 1100, seconds);
    this.#fade(this.#hum!.gain, 0.2, seconds);
  }

  /** A relay closing, somewhere in the building. */
  click() {
    const context = this.#context;
    if (!context || !this.#relay) return;
    const now = context.currentTime;
    for (const [delay, pitch] of [[0, 1900], [0.045, 1300]] as const) {
      const source = new AudioBufferSourceNode(context, { buffer: this.#noise(context, 0.03) });
      const filter = new BiquadFilterNode(context, { type: "bandpass", frequency: pitch, Q: 6 });
      const gain = new GainNode(context, { gain: 0 });
      gain.gain.setValueAtTime(0.22, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.03);
      source.connect(filter).connect(gain).connect(this.#master!);
      source.start(now + delay);
    }
  }

  #build() {
    const context = new AudioContext();
    this.#master = new GainNode(context, { gain: 0 });
    this.#master.connect(context.destination);

    this.#hum = new GainNode(context, { gain: 0.09 });
    this.#hum.connect(this.#master);
    // Slightly detuned harmonics beat against each other, so the hum is never still.
    for (const [frequency, gain] of [[50, 0.7], [100, 0.6], [100.3, 0.4], [150, 0.18], [250.2, 0.06]] as const) {
      const oscillator = new OscillatorNode(context, { frequency });
      oscillator.connect(new GainNode(context, { gain })).connect(this.#hum);
      oscillator.start();
    }

    const air = new AudioBufferSourceNode(context, { buffer: this.#noise(context, 7), loop: true });
    this.#air = new BiquadFilterNode(context, { type: "lowpass", frequency: 320, Q: 0.4 });
    air.connect(this.#air).connect(new GainNode(context, { gain: 0.16 })).connect(this.#master);
    air.start();

    this.#static = new GainNode(context, { gain: 0 });
    air.connect(new BiquadFilterNode(context, { type: "bandpass", frequency: 2100, Q: 0.7 })).connect(this.#static);
    this.#static.connect(this.#master);

    this.#context = context;
    this.enter(this.#place, 0.1);
    return context;
  }

  #noise(context: AudioContext, seconds: number) {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  #fade(param: AudioParam, value: number, seconds: number) {
    const now = this.#context?.currentTime ?? 0;
    const from = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(from, now);
    param.linearRampToValueAtTime(value, now + seconds);
  }
}

export const ambience = new Ambience();
