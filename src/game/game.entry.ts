import type { InputManager } from "@global/listeners/input-manager/input-manager.entry";
import { RenderManager } from "../render/render.entry";
import { GameState } from "./game-state/game-state.entry";
import { GameUpdate } from "./game-update/game-update.entry";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";
import { UIState } from "./ui-state/ui-state.entry";

export class GameObject {
    private lastTick: number;

    private gameState: GameState;
    private gameUpdate: GameUpdate;
    private uiState: UIState;

    private renderManager?: RenderManager;

    private inputManager?: InputManager;

    private constructor(gameState: GameState) {
        this.lastTick = 0;

        this.gameState = gameState;
        this.gameUpdate = new GameUpdate();
        this.uiState = new UIState();
    }

    public static async create(): Promise<GameObject> {
        const gameState = await GameState.create();

        return new GameObject(gameState);
    }

    public setRenderer(renderManager: RenderManager): void {
        this.renderManager = renderManager;
    }

    public setInput(inputManager: InputManager): void {
        this.inputManager = inputManager;
    }

    public initListeners(): void {
        this.uiState.initListeners();
        this.gameState.initListeners();
    }

    private update(deltaTime: number): void {
        this.gameUpdate.update(this.gameState, deltaTime);

        if (this.inputManager) {
            this.inputManager.update(deltaTime);
        }

        if (this.inputManager && this.renderManager) {
            const mouse = this.inputManager.mousePos();

            actionEventBus.emitGeometricEvent("tile_hovered", this.renderManager.screenToTile(mouse, this.gameState));
        }

        if (this.renderManager) {
            this.renderManager.renderState(this.gameState, this.uiState);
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