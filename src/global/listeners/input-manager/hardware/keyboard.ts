export class KeyboardListener {
    private activeKeys: Set<string>;
    private frameKeys: Set<string>;

    private initiateKeyListeners(canvas: HTMLCanvasElement): void {
        canvas.addEventListener("keydown", (event) => {
            const key: string = event.key.toLowerCase();

            this.activeKeys.add(key);
            this.frameKeys.add(key);
        });

        window.addEventListener("keyup", (event) => {
            const key: string = event.key.toLowerCase();

            this.activeKeys.delete(key);
        });

        window.addEventListener("blur", () => { // clear active keys on tab out
            this.activeKeys.clear();
            this.frameKeys.clear();
        });
    }

    public constructor(canvas: HTMLCanvasElement) {
        this.activeKeys = new Set;
        this.frameKeys = new Set;

        this.initiateKeyListeners(canvas);
    }

    public clearPressedKeys(): void {
        this.frameKeys.clear();
    }

    public getActiveKeys(): readonly string[] {
        return Array.from(this.activeKeys.values());
    }

    public getPressedkeys(): readonly string[] {
        return Array.from(this.frameKeys.values());
    }
}