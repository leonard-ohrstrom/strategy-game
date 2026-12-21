export class IDManager {
    private highestID: number;
    private readonly recycledIDs: number[];

    public constructor() {
        this.highestID = 0;
        this.recycledIDs = [];
    }

    public getID(): number {
        let id = this.recycledIDs.pop();

        if (id === undefined) {
            id = this.highestID;
            this.highestID++;
        }

        return id;
    }

    public recycleID(id: number): void {
        this.recycledIDs.push(id);
    }
}