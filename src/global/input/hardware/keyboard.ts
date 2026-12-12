export class KeyboardListener {
    private activeKeys: Set<string>;
    private frameKeys: Set<string>;

    private initiateKeyListeners(): void {
        window.addEventListener("keydown", (event) => {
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

    public constructor() {
        this.activeKeys = new Set;
        this.frameKeys = new Set;

        this.initiateKeyListeners();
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