export type EventHandler<T> = (arg: T) => void;
export type Unsubscribe = () => void;
export abstract class EventBus {
    public constructor() {}

    protected addHandler<T>(map: Map<string, Set<EventHandler<T>>>, logicalAction: string, handler: EventHandler<T>): Unsubscribe {
        let handlers = map.get(logicalAction);

        if (!handlers) {
            handlers = new Set();
            map.set(logicalAction, handlers);
        }

        handlers.add(handler);

        const removeHandlerFn = () => {
            handlers.delete(handler);

            if (handlers.size === 0) {
                map.delete(logicalAction);
            }
        }

        return removeHandlerFn;
    }

    protected emitEvent<T>(map: Map<string, Set<EventHandler<T>>>, logicalAction: string, arg: T): void {
        map.get(logicalAction)?.forEach(fn => fn(arg));
    }
}