import { KeyboardListener } from "./keyboard";
import { MouseListener } from "./mouse";

export class InputReader {
    private readonly keyboardListener: KeyboardListener;
    private readonly mouseListener: MouseListener;

    constructor() {
        this.keyboardListener = new KeyboardListener();
        this.mouseListener = new MouseListener();
    }

    public getKeys(): { active: readonly string[], pressed: readonly string[] } {

        const activeKeyboardKeys = this.keyboardListener.getActiveKeys();
        const activeMouseKeys = this.mouseListener.getActiveKeys();
        const activeKeys: readonly string[] = activeKeyboardKeys.concat(activeMouseKeys);

        const pressedKeyboardKeys = this.keyboardListener.getPressedkeys();
        const pressedMouseKeys = this.mouseListener.getPressedKeys();
        const pressedKeys: readonly string[] = pressedKeyboardKeys.concat(pressedMouseKeys);

        return { active: activeKeys, pressed: pressedKeys };
    }

    public newFrame(): void {
        this.keyboardListener.newFrame();
        this.mouseListener.newFrame();
    }
}