import type { Vector } from "@global/foundation/vector";
import { KeyboardListener } from "./keyboard";
import { MouseListener } from "./mouse";

export class InputState {
    private readonly keyboardListener: KeyboardListener;
    private readonly mouseListener: MouseListener;

    constructor() {
        this.keyboardListener = new KeyboardListener();
        this.mouseListener = new MouseListener();
    }

    public mousePos(): Vector {
        return this.mouseListener.position();
    }

    public getKeys(): { held: readonly string[], pressed: readonly string[] } {
        const activeKeys = this.keyboardListener.getActiveKeys().concat(this.mouseListener.getActiveKeys());
        const pressedKeys = this.keyboardListener.getPressedkeys().concat(this.mouseListener.getPressedKeys());

        return { held: activeKeys, pressed: pressedKeys };
    }

    /** Resets pressed keys, call at end of frame */
    public clearPressedKeys(): void {
        this.keyboardListener.clearPressedKeys();
        this.mouseListener.clearPressedKeys();
    }
}