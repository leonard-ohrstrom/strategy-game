import type { Vector } from "@global/foundation/vector";
import { GameState } from "../game-state/game-state.entry";

export class TileUpdater {
    private hoveredTile: Vector|null;
    private selectedTile: Vector|null;

    public constructor() {
        this.hoveredTile = null;
        this.selectedTile = null;
    }

    public getHoveredTile(): Vector|null {
        return this.hoveredTile?.copy() ?? null;
    }

    public getSelectedTile(): Vector|null {
        return this.selectedTile?.copy() ?? null;
    }

    public setSelectedTile(pos: Vector|null) {
        this.selectedTile = pos;
    }

    public tick(gameState: GameState) {
        // TOFIX: update tiles
    }
}