import { Game } from "./game/game.entry";
import { InputState } from "./input/input.entry";
import { RenderManager } from "./render/render.entry";

export async function boot(): Promise<void> {
    
    const gameLoop: Game = await Game.create();

    const renderManager = await RenderManager.create();

    gameLoop.setRenderer(renderManager);

    const inputState = new InputState();

    gameLoop.setInput(inputState);

    renderManager.initiateListeners(inputState);

    gameLoop.run();
}

boot();