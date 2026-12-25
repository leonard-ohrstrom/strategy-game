import type { Vector } from "@global/foundation/vector";
import type { GodMenuAction as GodMenuAction, TimeMenuAction } from "./ui-event-types";
import { EventBus, type EventHandler, type Unsubscribe } from "../event-bus";

class UIEventBus extends EventBus {
    private godHandlers: Map<string, Set<EventHandler<[Vector, string]>>>;
    private timeHandlers: Map<string, Set<EventHandler<undefined>>>;

    public constructor() {
        super();

        this.godHandlers = new Map();
        this.timeHandlers = new Map();
    }

    public addGodHandler(event: GodMenuAction, handler: EventHandler<[Vector, string]>): Unsubscribe {
        return this.addHandler(this.godHandlers, event, handler);
    }

    public addTimeHandler(event: TimeMenuAction, handler: EventHandler<undefined>): Unsubscribe {
        return this.addHandler(this.timeHandlers, event, handler);
    }

    public emitGodEvent(event: GodMenuAction, arg: [Vector, string]): void {
        this.emitEvent(this.godHandlers, event, arg);
    }

    public emitTimeEvent(event: TimeMenuAction): void {
        this.emitEvent(this.timeHandlers, event, undefined);
    }
}

export type { UIEventBus }
export const uiEventBus = new UIEventBus();