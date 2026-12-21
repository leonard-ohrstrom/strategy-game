import { GameState } from "../game-state/game-state.entry";

export class MilitaryUpdater {
    private readonly selectedTroops: Set<number>;

    public constructor() {
        this.selectedTroops = new Set<number>();
    }

    public tick(gameState: GameState) {
        gameState.troops.tick();
    }

    public setSelectedTroop(id: number|null) {
        this.selectedTroops.clear();

        if (id) {
            this.selectedTroops.add(id);
        }
    }
}