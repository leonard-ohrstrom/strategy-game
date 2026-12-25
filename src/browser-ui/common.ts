export function getElement(elementID: string): HTMLElement {
    const element = document.getElementById(elementID);

    if (element === null) {
        console.warn("Could not find ID '" + elementID + "' in document");
    }

    return element as HTMLElement;
}

export function focusCanvas(): void {
    document.querySelector("canvas")?.focus();
}