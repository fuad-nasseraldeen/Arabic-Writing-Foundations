/**
 * Tiny guarded haptic feedback for key mobile actions.
 * Uses navigator.vibrate where the browser supports it (Android Chrome);
 * silently does nothing elsewhere — notably iPhone Safari, which does
 * not expose vibration to websites.
 */
export function hapticTap() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(10);
    }
  } catch {
    /* haptics are decoration; never break the action */
  }
}
