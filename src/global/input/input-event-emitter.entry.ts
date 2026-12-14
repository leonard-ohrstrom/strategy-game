import type { ActionEventBus } from "./action/action-event-bus.entry";
import type { GenericAction, TimedAction } from "./action/defined-actions";
import { HELD_BINDINGS, PRESSED_BINDINGS, type ActionBindings } from "./action/key-action-bindings";
import type { InputState } from "./hardware/input-state.entry";

export class InputActionManager {
    private inputState: InputState;
    private eventBus: ActionEventBus;

    public constructor(inputState: InputState, eventBus: ActionEventBus) {
        this.inputState = inputState;
        this.eventBus = eventBus;
    }

    private bindingSatisfied<T extends string>(keyBindings: ActionBindings<T>, action: T, activeKeys: readonly string[]): boolean {
        const bindingKeys: string[]|undefined = keyBindings[action];

        if (!bindingKeys) {
            return false
        }

        return bindingKeys.every(key => activeKeys.includes(key));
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