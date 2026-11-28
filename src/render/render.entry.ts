import type { InputContract } from "../foundation/input-contract";
import { GameState } from "../game/game-state/game-state.entry";
import { AssetManager } from "./asset-manager";
import { Camera } from "./camera";
import { RenderEngine } from "./render-engine";
import { type RenderOrder, RenderPlanner } from "./render-planner";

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

        const renderer: RenderEngine = await RenderEngine.create(assetManager);

        const renderPlanner: RenderPlanner = new RenderPlanner(assetManager);

        const camera = new Camera();

        return new RenderManager(renderer, renderPlanner, camera);
    }

    public initiateListeners(input: InputContract): void {
        this.camera.initiateListeners(input);
    }

    public renderState(gameState: GameState, deltaTime: number): void {
        const renderQueue: RenderOrder[] = this.renderPlanner.planStateRender(gameState, this.camera);

        this.renderer.renderState(renderQueue);

        this.camera.update(deltaTime);
    }
}