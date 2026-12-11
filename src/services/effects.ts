/**
 * Sound + haptic feedback in one place.
 *
 * Both native modules are loaded defensively: if the installed app build does not contain them yet
 * (e.g. before running `npx expo run:android` once), every call silently does nothing instead of crashing.
 * Preferences are pushed in from settings by `useEffectsSync`.
 */
let Haptics: any = null;
try {
  Haptics = require('expo-haptics');
} catch {
  Haptics = null;
}

let Audio: any = null;
try {
  Audio = require('expo-audio');
} catch {
  Audio = null;
}

const SOURCES = {
  complete: require('../../assets/sounds/complete.wav'),
  celebrate: require('../../assets/sounds/celebrate.wav'),
};
type SoundName = keyof typeof SOURCES;

let soundOn = true;
let hapticsOn = true;
let audioReady = false;
const players: Partial<Record<SoundName, any>> = {};

export function configureEffects(opts: { sound?: boolean; haptics?: boolean }) {
  if (opts.sound !== undefined) soundOn = opts.sound;
  if (opts.haptics !== undefined) hapticsOn = opts.haptics;
}

function play(name: SoundName) {
  if (!soundOn || !Audio) return;
  try {
    if (!audioReady) {
      audioReady = true;
      // Short UI sounds: respect the silent switch and do not interrupt the user's music.
      Audio.setAudioModeAsync?.({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' })?.catch?.(() => {});
    }
    if (!players[name]) players[name] = Audio.createAudioPlayer(SOURCES[name]);
    const p = players[name];
    p.seekTo(0)?.catch?.(() => {}); // rewind so it can replay
    p.play();
  } catch {
    /* sound is a nicety, never a failure */
  }
}

function haptic(run: () => Promise<unknown> | void) {
  if (!hapticsOn || !Haptics) return;
  try {
    const r = run();
    (r as Promise<unknown> | undefined)?.catch?.(() => {});
  } catch {
    /* ignore */
  }
}

export const effects = {
  /** Light tick for ordinary taps (buttons, chips, tabs). */
  tap() {
    haptic(() => Haptics.selectionAsync());
  },
  /** A task was completed (or a reward redeemed). */
  complete() {
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    play('complete');
  },
  /** A stamp was earned or the level went up. */
  celebrate() {
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    haptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
    play('celebrate');
  },
  /** Something destructive is about to happen (delete confirmation). */
  warning() {
    haptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  },
};
