import type { Vector } from "@global/foundation/vector";
import type { GenericAction, GeometricAction, OtherAction, TimedAction } from "./defined-actions";

type EventHandler<T> = (arg: T) => void;
type Unsubscribe = () => void;
export class ActionEventBus {
    private timedHandlers: Map<TimedAction, Set<EventHandler<number>>>;
    private geometricHandlers: Map<GeometricAction, Set<EventHandler<Vector>>>;
    private genericHandlers: Map<GenericAction, Set<EventHandler<undefined>>>;
    private otherHandlers: Map<OtherAction, Set<EventHandler<unknown>>>;

    public constructor() {
        this.timedHandlers = new Map();
        this.geometricHandlers = new Map();
        this.genericHandlers = new Map();
        this.otherHandlers = new Map();
    }

    private addHandler<T>(map: Map<string, Set<EventHandler<T>>>, logicalAction: string, handler: EventHandler<T>): Unsubscribe {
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

    public addTimedListener(logicalAction: TimedAction, handler: EventHandler<number>): Unsubscribe {
        return this.addHandler(this.timedHandlers, logicalAction, handler);
    }

    public addGeometricListener(logicalAction: GeometricAction, handler: EventHandler<Vector>): Unsubscribe {
        return this.addHandler(this.geometricHandlers, logicalAction, handler);
    }

    public addGenericListener(logicalAction: GenericAction, handler: EventHandler<undefined>): Unsubscribe {
        return this.addHandler(this.genericHandlers, logicalAction, handler);
    }

    public addOtherListener(logicalAction: OtherAction, handler: EventHandler<unknown>): Unsubscribe {
        return this.addHandler(this.otherHandlers, logicalAction, handler);
    }

    private emitEvent<T>(map: Map<string, Set<EventHandler<T>>>, logicalAction: string, arg: T): void {
        map.get(logicalAction)?.forEach(fn => fn(arg));
    }

    public emitTimedEvent(logicalAction: TimedAction, deltaTime: number): void {
        this.emitEvent(this.timedHandlers, logicalAction, deltaTime);
    }

    public emitGeometricEvent(logicalAction: GeometricAction, vector: Vector): void {
        this.emitEvent(this.geometricHandlers, logicalAction, vector);
    }

    public emitGenericEvent(logicalAction: GenericAction): void {
        this.emitEvent(this.genericHandlers, logicalAction, undefined);
    }

    public emitOtherEvent(logicalAction: OtherAction, arg: unknown): void {
        this.emitEvent(this.otherHandlers, logicalAction, arg);
    }
}