export interface InputContract {
    addEventListener(logicalAction: string, handler: (arg?: unknown) => void): void;
    emitEvent(logicalAction: string, arg?: unknown): void;
}