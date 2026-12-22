import { uiEventBus } from "@global/listeners/ui-bus/ui-bus.entry";
import { getElement } from "./common";
import { Vector } from "@global/foundation/vector";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";

const menu: HTMLElement = getElement("god-menu") as HTMLElement;

const applyButton: HTMLInputElement = getElement("god-apply") as HTMLInputElement;
const minimizeButton: HTMLInputElement = getElement("god-minimize") as HTMLInputElement;

const inputX = getElement("god-x") as HTMLInputElement;
const inputY = getElement("god-y") as HTMLInputElement;

minimizeButton.onclick = () => {
    menu.classList.toggle('minimized');
};

applyButton.onclick = () => {
    const x = Number(inputX.value);
    const y = Number(inputY.value);

    if (isNaN(x) || isNaN(y)) {
        return;
    }

    const input = (getElement("god-input") as HTMLInputElement);
    const arg: [Vector, string] = [new Vector(x, y), input.value];

    const action = getElement("god-action") as HTMLInputElement;
    switch (action.value) {
        case "add-troop":
            uiEventBus.emitGodEvent("troop_add", arg);
            break;

        case "remove-troop":
            uiEventBus.emitGodEvent("troop_remove", arg);
            break;

        case "set-owner":
            uiEventBus.emitGodEvent("set_owner", arg);
            break;

        case "set-controller":
            uiEventBus.emitGodEvent("set_controller", arg);
            break;

        case "get-tile":
            uiEventBus.emitGodEvent("read_tile", arg);
            break;

        case "get-troop":
            uiEventBus.emitGodEvent("read_troop", arg);
            break;

        default:
            console.error(`unexpected action ${action}`);
            return;
    }
};

actionEventBus.addGeometricListener("tile_selected", tile => {
    inputX.value = tile.x.toString();
    inputY.value = tile.y.toString();
});

actionEventBus.addGenericListener("map_deselect", () => {
    inputX.value = "";
    inputY.value = "";
});