import { EventBus } from "../event-bus";
import type { GameEvent } from "./game-events";

type EventHandler<T> = (arg: T) => void;
type Unsubscribe = () => void;
class GameEventBus extends EventBus {
    private gameHandlers: Map<GameEvent, Set<EventHandler<unknown>>>;

    public constructor() {
        super();

        this.gameHandlers = new Map();
    }

    public addGameListener(logicalAction: GameEvent, handler: EventHandler<unknown>): Unsubscribe {
        return this.addHandler(this.gameHandlers, logicalAction, handler);
    }

    public emitGameEvent(logicalAction: GameEvent, arg: unknown): void {
        this.emitEvent(this.gameHandlers, logicalAction, arg);
    }
}

export type { GameEventBus };
export const gameEventBus = new GameEventBus();