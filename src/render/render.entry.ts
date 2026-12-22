import type { ActionEventBus } from "@global/listeners/action-bus/action-bus.entry";
import { GameState } from "../game/game-state/game-state.entry";
import { AssetManager } from "./asset-manager";
import { Camera } from "./camera";
import { RenderEngine } from "./render-engine";
import { type RenderOrder, RenderPlanner } from "./render-planner";
import type { Vector } from "@global/foundation/vector";
import type { UIState } from "../game/ui-state/ui-state.entry";

export class RenderManager {
    private renderPlanner: RenderPlanner;
    private renderer: RenderEngine;

    private camera: Camera;

    private constructor(renderer: RenderEngine, renderPlanner: RenderPlanner, camera: Camera) {
        this.renderer = renderer;
        this.renderPlanner = renderPlanner;
        this.camera = camera;
    }

    public static async create(): Promise<RenderManager> {
        const assetManager: AssetManager = new AssetManager();

        const camera = new Camera();

        const renderer: RenderEngine = await RenderEngine.create(assetManager);

        const renderPlanner: RenderPlanner = new RenderPlanner(assetManager, camera);

        return new RenderManager(renderer, renderPlanner, camera);
    }

    public setEventListeners(eventBus: ActionEventBus) {
        this.camera.setEventListeners(eventBus);
    }

    public screenToTile(screenPixel: Vector, gameState: GameState) {
        return this.renderPlanner.screenToTile(screenPixel, gameState);
    }

    public renderState(gameState: GameState, uiState?: UIState): void {
        const renderQueue: RenderOrder[] = this.renderPlanner.planStateRender(gameState);

        if (uiState) {
            renderQueue.push(...this.renderPlanner.planUIRender(uiState));
        }

        this.renderer.renderState(renderQueue);
    }
}