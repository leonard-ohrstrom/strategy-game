import type { Vector } from "@global/foundation/vector";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";

export class UIState {
    private selectedTile: Vector|null;
    private hoveredTile: Vector|null;
    private selectedTroops: Set<Number>;

    public constructor() {
        this.selectedTile = null;
        this.hoveredTile = null;
        this.selectedTroops = new Set();
    }

    public initListeners(): void {
        actionEventBus.addGenericListener("select", () => {
            // press selected tile (=> select troops on tile)
            if (this.selectedTile && this.hoveredTile?.equals(this.selectedTile)) {
                actionEventBus.emitGeometricEvent("select_troops_on_tile", this.selectedTile);
                this.selectedTile = null;
                return;
            }

            this.selectedTile = this.hoveredTile;
            if (this.selectedTile) {
                actionEventBus.emitGeometricEvent("tile_selected", this.selectedTile);
            }
        });
    
        actionEventBus.addGenericListener("troop_selected", id => {
            if (typeof id !== "number") {
                throw new Error("expected numeric id, instead got:" + id);
            }
            this.selectedTroops.add(id);
        });

        actionEventBus.addGeometricListener("tile_hovered", point => {
            this.hoveredTile = point;
        });

        actionEventBus.addGenericListener("deselect", () => {
            this.selectedTroops.clear();
            this.selectedTile = null;
        });
    }

    public getSelectedTile(): Vector|null {
        return this.selectedTile?.copy() ?? null;
    }

    public getHoveredTile(): Vector|null {
        return this.hoveredTile?.copy() ?? null;
    }
}