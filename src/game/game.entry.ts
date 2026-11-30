import { RenderManager } from "../render/render.entry";
import { GameState } from "./game-state/game-state.entry";
import { GameUpdate } from "./game-update/game-update.entry";
import type { InputState } from "../input/input.entry";
import type { InputContract } from "../foundation/input-contract";

export class Game {
    private lastTick: number;

    private gameState: GameState;
    private gameUpdate: GameUpdate;

    private renderManager?: RenderManager;

    private input?: InputState;

    private constructor(gameState: GameState) {
        this.lastTick = 0;

        this.gameState = gameState;
        this.gameUpdate = new GameUpdate();
    }

    public static async create(): Promise<Game> {
        const gameState = await GameState.create();

        return new Game(gameState);
    }

    public setRenderer(renderManager: RenderManager): void {
        this.renderManager = renderManager;
    }

    private initiateListeners(input: InputContract) {
        this.gameUpdate.initiateListeners(input);
    }

    public setInput(input: InputState) {
        this.input = input;

        this.initiateListeners(input);
    }

    private update(deltaTime: number): void {
        this.gameUpdate.update(this.gameState, deltaTime);

        if (this.renderManager) {
            this.renderManager.renderState(this.gameState, deltaTime);
        }

        if (this.input) {
            this.input.update(deltaTime);
        }
    }

    private tickLoop = (timestamp: number): void => {
        const deltaTime: number = timestamp - this.lastTick;
        this.lastTick = timestamp;

        this.update(deltaTime);

        requestAnimationFrame(this.tickLoop);
    }

    public run(): void {
        this.lastTick = performance.now();
        requestAnimationFrame(this.tickLoop);
    }
}