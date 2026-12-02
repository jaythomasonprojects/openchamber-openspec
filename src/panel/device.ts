import type { HostDevice } from "@openchamber/sdk";

export interface FrameSize {
  readonly width: number;
  readonly height: number;
}

/** Comparable keyboard-closed sizes retain a shrink delivered before its device report. */
export interface ClosedFrame {
  readonly tallest: FrameSize | null;
  readonly latest: FrameSize | null;
}

export interface DeviceLayout {
  readonly keyboard: number;
  readonly closed: ClosedFrame;
}

/** Allow for rounding between the host's keyboard report and the frame height. */
const SHRINK_TOLERANCE = 2;

/** Calculates the keyboard overlap not already removed by the host's frame resize. */
export function deviceLayout(
  device: Pick<HostDevice, "keyboard"> | undefined,
  frame: FrameSize,
  closed: ClosedFrame,
): DeviceLayout {
  const keyboard = Math.max(0, device?.keyboard ?? 0);
  const sameWidth = (size: FrameSize | null) => (size?.width === frame.width ? size : null);
  const tallest = sameWidth(closed.tallest);
  if (keyboard === 0) {
    return {
      keyboard: 0,
      closed: {
        tallest: tallest && tallest.height > frame.height ? tallest : frame,
        latest: frame,
      },
    };
  }
  const latest = sameWidth(closed.latest) ?? tallest;
  const unexplained = tallest && latest ? tallest.height - latest.height : 0;
  // Resize and ready arrive separately. Only a full keyboard-sized unexplained shrink is
  // attributed to the keyboard; a smaller closed-frame change becomes the new reference.
  const reference = unexplained >= keyboard - SHRINK_TOLERANCE ? tallest : latest;
  const shrunk = reference ? Math.max(0, reference.height - frame.height) : 0;
  return {
    keyboard: Math.max(0, keyboard - shrunk),
    closed: { tallest: reference, latest: reference },
  };
}

/** Owns device layout updates from ready reports and frame resizes. */
export function mountDevice() {
  let device: HostDevice | undefined;
  let layout: DeviceLayout = { keyboard: 0, closed: { tallest: null, latest: null } };
  function apply() {
    layout = deviceLayout(
      device,
      { width: window.innerWidth, height: window.innerHeight },
      layout.closed,
    );
    document.documentElement.style.setProperty("--oc-keyboard", `${layout.keyboard}px`);
  }
  window.addEventListener("resize", apply);
  return {
    update(next: HostDevice | undefined) {
      device = next;
      apply();
    },
    dispose() {
      window.removeEventListener("resize", apply);
    },
  };
}
