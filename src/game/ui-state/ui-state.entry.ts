import type { Vector } from "@global/foundation/vector";
import type { ActionEventBus } from "@global/input/action/action-event-bus.entry";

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
        });

        eventBus.addGeometricListener("tile_hovered", point => {
            this.hoveredTile = point;
        });

        eventBus.addGenericListener("map_deselect", () => {
            this.selectedTroops.clear();
            this.selectedTile = null;
        });

        eventBus.addOtherListener("troop_selected", (id) => {
            if (typeof id !== "number") {
                throw new Error("expected number as selected troop id");
            }

            this.selectedTroops.add(id);
        });
    }

    public getSelectedTile(): Vector|null {
        return this.selectedTile?.copy() ?? null;
    }

    public getHoveredTile(): Vector|null {
        return this.hoveredTile?.copy() ?? null;
    }
}