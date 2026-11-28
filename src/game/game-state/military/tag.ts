export class IDManager {
    private tagNumber: number;
    private readonly recycledIDs: number[];

    public constructor() {
        this.tagNumber = 0;
        this.recycledIDs = [];
    }

    public getID(): number {
        let id = this.recycledIDs.pop();

        if (id === undefined) {
            id = this.tagNumber;
            this.tagNumber++;
        }

        return id;
    }

    public recycleID(id: number): void {
        this.recycledIDs.push(id);
    }
}