import { Game } from "./game/game.entry";
import { RenderManager } from "./render/render.entry";

export async function boot(): Promise<void> {
    const gameLoop = await Game.create();

    const renderManager = await RenderManager.create();
    gameLoop.setRenderer(renderManager);

    gameLoop.run();
}

boot();