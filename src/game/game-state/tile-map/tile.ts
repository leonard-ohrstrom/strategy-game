export class Tile {
    private readonly terrain: string;
    private owner: string|null;
    private controller: string|null;

    public constructor(terrain: string, owner: string|null, controller: string|null) {
        this.terrain = terrain;
        this.owner = owner;
        this.controller = controller ?? owner;
    }

    public getTerrain(): string {
        return this.terrain;
    }

    public getOwner(): string|null {
        return this.owner;
    }

    public getController(): string|null {
        return this.controller;
    }

    /**
     * transfers ownership and sets controller to new owner
     */
    public transferOwnership(newOwner: string|null): void {
        this.owner = newOwner;
        this.controller = newOwner;
    }

    public setController(newController: string): void {
        this.controller = newController;
    }
}