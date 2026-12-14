import { ActionEventBus } from "@global/input/action/action-event-bus.entry";
import { Game } from "./game/game.entry";
import { RenderManager } from "./render/render.entry";

export async function boot(): Promise<void> {
    const gameLoop = await Game.create();

    const renderManager = await RenderManager.create();
    gameLoop.setRenderer(renderManager);

    const eventBus = new ActionEventBus();
    gameLoop.setEventListeners(eventBus);
    renderManager.setEventListeners(eventBus);

    gameLoop.run();
}

boot();