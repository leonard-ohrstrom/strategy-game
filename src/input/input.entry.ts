import { type InputContract } from "../foundation/input-contract";
import { InputReader } from "./input-reader/input-reader.entry";
import { KEY_MAPPINGS } from "./key-mappings";

type HandlerFn = (arg: unknown) => void;

export class InputState implements InputContract {
    private readonly events: Map<string, Set<HandlerFn>>;

    private readonly inputReader: InputReader;

    constructor() {
        this.events = new Map<string, Set<HandlerFn>>();

        this.inputReader = new InputReader();
    }

    public addEventListener(logicalAction: string, effect: HandlerFn): void {
        let listeners: Set<HandlerFn>|undefined = this.events.get(logicalAction);

        if (listeners) {
            // logicalAction -> Set<HandlerFn> mapping already exists
            listeners.add(effect);
        } else {
            // mapping does not exist, need to create set and add to Map
            listeners = new Set<HandlerFn>();

            listeners.add(effect);

            this.events.set(logicalAction, listeners);
        }
    }

    public emitEvent(logicalAction: string, arg: unknown): void {
        this.events.get(logicalAction)?.forEach(event => event(arg));
        console.log(logicalAction);
    }

    public update(deltaTime: number): void {
        // emit event for each held key
        this.inputReader.getKeys().active.forEach(key => {
            const logicalAction: string | undefined = KEY_MAPPINGS["held"][key];
            if (logicalAction) this.emitEvent(logicalAction, deltaTime);
        });

        // emit event for each pressed key
        this.inputReader.getKeys().pressed.forEach(key => {
            const logicalAction: string | undefined = KEY_MAPPINGS["frame"][key];
            if (logicalAction) this.emitEvent(logicalAction, deltaTime);
        });

        this.inputReader.newFrame();
    }
}