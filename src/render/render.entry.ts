import { GameState } from "../game/game-state/game-state.entry";
import { AssetManager } from "./asset-manager";
import { Camera } from "./camera";
import { RenderEngine } from "./render-engine";
import { type RenderOrder, RenderPlanner } from "./render-planner";

export class RenderManager {
    private renderPlanner: RenderPlanner;
    private renderer: RenderEngine;

    private constructor(renderer: RenderEngine, renderPlanner: RenderPlanner) {
        this.renderer = renderer;
        this.renderPlanner = renderPlanner;
    }

    public static async create(): Promise<RenderManager> {
        const assetManager: AssetManager = new AssetManager();

        const camera = new Camera();

        const renderer: RenderEngine = await RenderEngine.create(assetManager);
        const renderPlanner: RenderPlanner = new RenderPlanner(assetManager, camera);

        return new RenderManager(renderer, renderPlanner);
    }

    public renderState(gameState: GameState): void {
        const renderQueue: RenderOrder[] = this.renderPlanner.planStateRender(gameState);

        this.renderer.renderState(renderQueue);
    }
}