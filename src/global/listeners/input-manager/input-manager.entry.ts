import type { Vector } from "@global/foundation/vector";
import type { ActionEventBus } from "../action-bus/action-bus.entry";
import type { GenericAction, TimedAction } from "../action-bus/action-events";
import { HELD_BINDINGS, PRESSED_BINDINGS, type ActionBindings } from "./key-action-bindings";
import { InputState, type KeyState } from "./hardware/input-state";

export class InputManager {
    private inputState: InputState;
    private eventBus: ActionEventBus;

    public constructor(eventBus: ActionEventBus) {
        // get canvas
        const canvas = document.querySelector("canvas");
        if (!canvas) {
            throw new Error("no canvas found");
        }

        this.inputState = new InputState(canvas);

        this.eventBus = eventBus;
    }

    public mousePos(): Vector {
        return this.inputState.mousePos();
    }

    private bindingSatisfied<T extends string>(bindings: ActionBindings<T>, action: T, activeKeys: KeyState): boolean {
        const keybinding: KeyState|undefined = bindings[action];
        if (!keybinding) {
            return false;
        }

        return keybinding.pressed.every(key => activeKeys.pressed.includes(key))
               && keybinding.held.every(key => activeKeys.held.includes(key));
    }

    public update(deltaTime: number): void {
        const keys = this.inputState.getKeys();

        for (const logicalAction of Object.keys(HELD_BINDINGS) as TimedAction[]) {
            if (this.bindingSatisfied(HELD_BINDINGS, logicalAction, keys)) {
                console.log(logicalAction);
                this.eventBus.emitTimedEvent(logicalAction, deltaTime);
            }
        }

        for (const logicalAction of Object.keys(PRESSED_BINDINGS) as GenericAction[]) {
            if (this.bindingSatisfied(PRESSED_BINDINGS, logicalAction, keys)) {
                console.log(logicalAction);
                this.eventBus.emitGenericEvent(logicalAction);
            }
        }

        this.inputState.clearPressedKeys();
    }
}