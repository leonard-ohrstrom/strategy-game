import type { Vector } from "@global/foundation/vector";
import type { GodMenuActions as GodMenuAction } from "./ui-event-types";

type EventHandler<T> = (arg: T) => void;
type Unsubscribe = () => void;
class UIEventBus {
    private godHandlers: Map<string, Set<EventHandler<[Vector, string]>>>;

    public constructor() {
        this.godHandlers = new Map();
    }

    private addHandler<T>(map: Map<string, Set<EventHandler<T>>>, event: string, handler: EventHandler<T>): Unsubscribe {
        let handlers = map.get(event);

        if (!handlers) {
            handlers = new Set();
            map.set(event, handlers);
        }

        handlers.add(handler);

        const removeHandlerFn = () => {
            handlers.delete(handler);

            if (handlers.size === 0) {
                map.delete(event);
            }
        }

        return removeHandlerFn;
    }

    public addGodHandler(event: GodMenuAction, handler: EventHandler<[Vector, string]>): Unsubscribe {
        return this.addHandler(this.godHandlers, event, handler);
    }

    private emitEvent<T>(map: Map<string, Set<EventHandler<T>>>, event: string, arg: T): void {
        map.get(event)?.forEach(fn => fn(arg));
    }

    public emitGodEvent(event: GodMenuAction, arg: [Vector, string]) {
        this.emitEvent(this.godHandlers, event, arg);
    }
}

export type { UIEventBus }
export const uiEventBus = new UIEventBus();