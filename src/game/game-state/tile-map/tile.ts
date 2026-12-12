export class Tile {
    private readonly terrainValue: string;
    private ownerValue: string | null;
    public controller: string | null;
    private readonly unitsValue: Set<number>;

    public constructor(terrain: string, owner: string | null, controller: string | null, unitIDs: readonly number[]) {
        this.terrainValue = terrain;
        this.ownerValue = owner;
        this.controller = controller ?? owner;
        this.unitsValue = new Set(unitIDs);
    }

    public get terrain(): string {
        return this.terrainValue;
    }

    public get owner(): string | null {
        return this.ownerValue;
    }

    public get units(): number[] {
        return Array.from(this.unitsValue);
    }

    /**
     * transfers ownership and sets controller to new owner
     */
    public transferOwnership(newOwner: string | null) {
        this.ownerValue = newOwner;
        this.controller = newOwner;
    }

    public addUnit(id: number): void {
        if (this.unitsValue.has(id)) {
            throw new Error("troop " + id + " already on tile");
        }

        this.unitsValue.add(id);
    }

    public removeUnit(id: number): void {
        const wasRemoved = this.unitsValue.delete(id);

        if (!wasRemoved) {
            throw new Error("troop " + id + " not on tile");
        }
    }
}