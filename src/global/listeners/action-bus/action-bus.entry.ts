import type { Vector } from "@global/foundation/vector";
import type { GenericAction, GeometricAction, TimedAction } from "./action-events";
import { EventBus } from "../event-bus";

type EventHandler<T> = (arg: T) => void;
type Unsubscribe = () => void;
class ActionEventBus extends EventBus {
    private timedHandlers: Map<TimedAction, Set<EventHandler<number>>>;
    private geometricHandlers: Map<GeometricAction, Set<EventHandler<Vector>>>;
    private genericHandlers: Map<GenericAction, Set<EventHandler<undefined>>>;

    public constructor() {
        super();

        this.timedHandlers = new Map();
        this.geometricHandlers = new Map();
        this.genericHandlers = new Map();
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

    public emitTimedEvent(logicalAction: TimedAction, deltaTime: number): void {
        this.emitEvent(this.timedHandlers, logicalAction, deltaTime);
    }

    public emitGeometricEvent(logicalAction: GeometricAction, vector: Vector): void {
        this.emitEvent(this.geometricHandlers, logicalAction, vector);
    }

    public emitGenericEvent(logicalAction: GenericAction): void {
        this.emitEvent(this.genericHandlers, logicalAction, undefined);
    }
}

export type { ActionEventBus };
export const actionEventBus = new ActionEventBus();