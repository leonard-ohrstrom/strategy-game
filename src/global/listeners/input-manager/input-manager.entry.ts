import type { Vector } from "@global/foundation/vector";
import type { ActionEventBus } from "../action-bus/action-bus.entry";
import type { GenericAction, TimedAction } from "../action-bus/action-event-types";
import { HELD_BINDINGS, PRESSED_BINDINGS, type ActionBindings } from "../action-bus/key-action-bindings";
import { InputState } from "./hardware/input-state";

export class InputManager {
    private inputState: InputState;
    private eventBus: ActionEventBus;

    public constructor(eventBus: ActionEventBus) {
        // get canvas
        const canvas = document.querySelector("canvas");
        if (!canvas) {
            throw new Error("no canvas found");
        }

        // make canvas focusable
        canvas.tabIndex = 0;
        canvas.focus();
        canvas.addEventListener("click", () => {
            canvas.focus();
        });

        this.inputState = new InputState(canvas);

        this.eventBus = eventBus;
    }

    private bindingSatisfied<T extends string>(keyBindings: ActionBindings<T>, action: T, activeKeys: readonly string[]): boolean {
        const bindingKeys: string[]|undefined = keyBindings[action];

        if (!bindingKeys) {
            return false
        }

        return bindingKeys.every(key => activeKeys.includes(key));
    }

    public mousePos(): Vector {
        return this.inputState.mousePos();
    }

    private bindingSatisfiedHeld(logicalAction: TimedAction, heldKeys: readonly string[]): boolean {
        return this.bindingSatisfied(HELD_BINDINGS, logicalAction, heldKeys);
    }

    private bindingSatisfiedPressed(logicalAction: GenericAction, pressedKeys: readonly string[]): boolean {
        return this.bindingSatisfied(PRESSED_BINDINGS, logicalAction, pressedKeys);
    }

    public update(deltaTime: number): void {
        const keys = this.inputState.getKeys();

        for (const logicalAction of Object.keys(HELD_BINDINGS) as TimedAction[]) {
            if (this.bindingSatisfiedHeld(logicalAction, keys.held)) {
                this.eventBus.emitTimedEvent(logicalAction, deltaTime);
            }
        }

        for (const logicalAction of Object.keys(PRESSED_BINDINGS) as GenericAction[]) {
            if (this.bindingSatisfiedPressed(logicalAction, keys.pressed)) {
                this.eventBus.emitGenericEvent(logicalAction);
            }
        }

        this.inputState.clearPressedKeys();
    }
}