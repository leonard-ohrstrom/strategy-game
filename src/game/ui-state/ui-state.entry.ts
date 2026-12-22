import type { Vector } from "@global/foundation/vector";
import type { ActionEventBus } from "@global/listeners/action-bus/action-bus.entry";

export class UIState {
    private selectedTile: Vector|null;
    private hoveredTile: Vector|null;
    private selectedTroops: Set<Number>;

    public constructor() {
        this.selectedTile = null;
        this.hoveredTile = null;
        this.selectedTroops = new Set();
    }

    public setEventListeners(eventBus: ActionEventBus): void {
        eventBus.addGenericListener("map_select", () => {
            this.selectedTile = this.hoveredTile;
            if (this.selectedTile) {
                eventBus.emitGeometricEvent("tile_selected", this.selectedTile);
            }
        });

        eventBus.addGeometricListener("tile_hovered", point => {
            this.hoveredTile = point;
        });

        eventBus.addGenericListener("map_deselect", () => {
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