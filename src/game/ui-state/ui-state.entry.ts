import type { Vector } from "@global/foundation/vector";

export class UIState {
    private selectedTile: Vector|null;
    private hoveredTile: Vector|null;
    private selectedTroops: Set<Number>;

    public constructor() {
        this.selectedTile = null;
        this.hoveredTile = null;
        this.selectedTroops = new Set();
    }
}