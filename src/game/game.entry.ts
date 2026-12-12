import { InputActionManager } from "@global/input/input-action-manager.entry";
import { RenderManager } from "../render/render.entry";
import { GameState } from "./game-state/game-state.entry";
import { GameUpdate } from "./game-update/game-update.entry";
import { InputState } from "@global/input/hardware/input-state.entry";
import { ActionEventBus } from "@global/input/action/action-event-bus.entry";

export class Game {
    private lastTick: number;

    private gameState: GameState;
    private gameUpdate: GameUpdate;

    private renderManager?: RenderManager;

    private input: InputActionManager;

    private constructor(gameState: GameState) {
        this.lastTick = 0;

        this.gameState = gameState;
        this.gameUpdate = new GameUpdate();

        this.input = new InputActionManager(new InputState(), new ActionEventBus()); // TODO: remove after testing
    }

    public static async create(): Promise<Game> {
        const gameState = await GameState.create();

        return new Game(gameState);
    }

    public setRenderer(renderManager: RenderManager): void {
        this.renderManager = renderManager;
    }

    private update(deltaTime: number): void {
        this.gameUpdate.update(this.gameState, deltaTime);
        this.input.update(deltaTime);

        if (this.renderManager) {
            this.renderManager.renderState(this.gameState);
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