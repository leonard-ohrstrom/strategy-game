import { getElement } from "./common";

const menu: HTMLElement = getElement("god-menu") as HTMLElement;

const applyButton: HTMLInputElement = getElement("god-apply") as HTMLInputElement;
const minimizeButton: HTMLInputElement = getElement("god-minimize") as HTMLInputElement;

minimizeButton.onclick = () => {
    menu.classList.toggle('minimized');
};

applyButton.onclick = () => {
    // TODO: stub
};