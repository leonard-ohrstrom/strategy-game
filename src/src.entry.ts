import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";
import { GameObject } from "./game/game.entry";
import { RenderManager } from "./render/render.entry";
import { InputManager } from "@global/listeners/input-manager/input-manager.entry";

async function boot(): Promise<void> {
    const gameInstance = await GameObject.create();

    const renderManager = await RenderManager.create();
    gameInstance.setRenderer(renderManager);

    const inputManager = new InputManager(actionEventBus);
    gameInstance.setInput(actionEventBus, inputManager);
    renderManager.setEventListeners(actionEventBus);

    gameInstance.run();
}

boot();