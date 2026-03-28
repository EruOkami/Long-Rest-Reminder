const MODULE_ID = "long-rest-reminder";
const FLAG = "globalLongRestTimer";
const HOURS = 24;
const SECONDS = HOURS * 3600;

// ==============================
// SET / RESET TIMER (GLOBAL)
// ==============================
// Triggered by Rest Recovery prompt (NOT per actor)
Hooks.on("rest-recovery.startRest", async (data) => {
  if (!game.user.isGM) return;
  if (data?.restType !== "long") return;

  const targetTime = game.time.worldTime + SECONDS;

  await game.settings.set(MODULE_ID, FLAG, targetTime);

  console.log(`[${MODULE_ID}] Global timer set/reset (24h)`);
  ui.notifications.info("⏳ Long rest timer started/reset (24h)");
});

// ==============================
// CHECK TIMER ON TIME ADVANCE
// ==============================
Hooks.on("updateWorldTime", async () => {
  if (!game.user.isGM) return;

  const target = game.settings.get(MODULE_ID, FLAG);
  if (!target) return;

  if (game.time.worldTime >= target) {
    showReminder();
    await game.settings.set(MODULE_ID, FLAG, null);
  }
});

// ==============================
// CHECK TIMER ON LOAD
// ==============================
Hooks.once("ready", async () => {
  if (!game.user.isGM) return;

  const target = game.settings.get(MODULE_ID, FLAG);
  if (!target) return;

  if (game.time.worldTime >= target) {
    showReminder();
    await game.settings.set(MODULE_ID, FLAG, null);
  }
});

// ==============================
// REGISTER SETTING (PERSISTENCE)
// ==============================
Hooks.once("init", () => {
  game.settings.register(MODULE_ID, FLAG, {
    name: "Long Rest Timer",
    scope: "world",
    config: false,
    type: Number,
    default: null
  });
});

// ==============================
// POPUP (GM ONLY)
// ==============================
function showReminder() {
  new Dialog({
    title: "Long Rest Reminder",
    content: `<p>No long rest has been prompted in the last 24 in-game hours.</p>`,
    buttons: {
      ok: {
        label: "Close"
      }
    }
  }).render(true);
}