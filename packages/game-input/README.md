# Game Input

`@one-more-glow/game-input` turns keyboard events and gamepad snapshots into
device state that an app can read once per frame. It reports what is held and
what was newly pressed. Your app adapts browser input and maps that state to
game actions such as moving or firing.

## Get started: read keyboard input each frame

Create one `InputDevices` instance for the app. Send it keyboard events, then
read a frame after supplying the gamepad snapshots collected by your app.

```ts
import { InputDevices, type GamepadSnapshot } from "@one-more-glow/game-input";

const devices = new InputDevices();

window.addEventListener("keydown", (event) => {
  devices.keyDown(event.code || null, event.key, event.repeat);
});
window.addEventListener("keyup", (event) => {
  devices.keyUp(event.code || null, event.key);
});

function readControls(gamepads: readonly GamepadSnapshot[]) {
  const frame = devices.read(gamepads);
  const moveHeld = frame.keyboard.down.some(({ code }) => code === "KeyW");
  const startPressed = frame.keyboard.pressed.some(({ code }) => code === "Enter");
  return { moveHeld, startPressed };
}
```

Call `readControls` once per game frame. The app supplies `gamepads`; this
package does not poll the browser Gamepad API.
While W is held, `moveHeld` is true. `startPressed` is true only in the frame
where Enter is first pressed.

## Common tasks

### Supply gamepad state

Read gamepads in your app and pass one snapshot for each connected controller.
Use a new `connectionId` when a controller reconnects so its old button state
is not reused.

```ts
function toSnapshot(gamepad: Gamepad, connectionId: string): GamepadSnapshot {
  return {
    connectionId,
    axes: [...gamepad.axes],
    buttons: gamepad.buttons.map((button) => button.pressed),
  };
}
```

### Tell a held control from a new press

In code that has read a frame with `devices.read(gamepads)`, use `down` when an
action should continue while the player holds a key. Use `pressed` for an
action that should happen once when the player starts pressing it. Reading a
frame consumes keyboard press entries; a held key remains in `down` until
key-up.

```ts
const moveHeld = frame.keyboard.down.some(({ code }) => code === "KeyW");
const startPressed = frame.keyboard.pressed.some(({ code }) => code === "Enter");
```

Gamepad frames use `buttonsDown` and `buttonsPressed` in the same way:

```ts
const fireHeld = frame.gamepads[0]?.buttonsDown.has(0) ?? false;
const firePressed = frame.gamepads[0]?.buttonsPressed.has(0) ?? false;
```

### Prevent held keys from carrying into another screen

When a screen change should ignore keys that are already down, call
`suppressKeyboardUntilReleased()`. Those keys stay blocked until key-up. The
app decides when to use suppression. Call it on the shared `devices` instance.

```ts
devices.suppressKeyboardUntilReleased();
```

## API at a glance

- `keyDown(code, key, repeat?)` and `keyUp(code, key)` update keyboard state.
- `read(gamepads)` returns one `DeviceInputFrame` and consumes pending keyboard
  press entries.
- `DeviceInputFrame.keyboard.down` lists held keys; `.pressed` lists fresh key
  presses.
- Each `DeviceInputFrame.gamepads` entry has axes, held button indices and
  newly pressed button indices.
- `GamepadSnapshot` is the browser-independent value the app supplies for each
  connected gamepad.
- `blockKeyUntilReleased`, `suppressKeyboardUntilReleased`, `clearKeyboard` and
  `suppressGamepadButtonsWhileHeld` handle input lifecycle changes.

The [specification](docs/specs/SPEC.md) describes all exported types and
methods, gamepad connection tracking, focus and screen transitions, and the
full behavior contract.

## Why the app adapts browser input

This package tracks device state; it does not read DOM events or choose what a
button means in a particular game. Each app owns event handling, gamepad
polling, control mappings and screen rules. That keeps the package usable
without browser globals and lets each game choose controls that fit its needs.

## Build and check in this workspace

Run these commands from the repository root:

```sh
npm run build --workspace=@one-more-glow/game-input
npm run check --workspace=@one-more-glow/game-input
npm run test --workspace=@one-more-glow/game-input
```
