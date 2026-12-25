import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";
import { focusCanvas, getElement } from "./common";
import { gameEventBus } from "@global/listeners/game-bus/game-event-bus.entry";

const pauseButton = getElement("time-pause") as HTMLInputElement;
pauseButton.onclick = () => {
    actionEventBus.emitGenericEvent("pause_toggle");
};

gameEventBus.addGameListener("game_paused", () => {
    pauseButton.textContent = "▶";
});

gameEventBus.addGameListener("game_unpaused", () => {
    pauseButton.textContent = "Ⅱ";
});

const dateDiv = getElement("time-date") as HTMLElement;
gameEventBus.addGameListener("new_date", (date) => {
    if (!(typeof date === "string")) {
        throw new Error("expected date as string");
    }
    dateDiv.textContent = date;
});

const decreaseSpeedButton = getElement("time-minus");
decreaseSpeedButton.onclick = () => {
    actionEventBus.emitGenericEvent("decrease_time_speed");
};

const increaseSpeedButton = getElement("time-plus");
increaseSpeedButton.onclick = () => {
    actionEventBus.emitGenericEvent("increase_time_speed");
};

const speedDiv = getElement("time-speed") as HTMLElement;
gameEventBus.addGameListener("new_speed", (speed) => {
    if (!(typeof speed === "number")) {
        throw new Error("expected speed as number");
    }
    speedDiv.textContent = speed.toString();
});

// dont lose focus on click
const timeMenu = getElement("time-menu") as HTMLElement;
timeMenu.addEventListener("click", () => focusCanvas());