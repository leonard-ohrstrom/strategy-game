import type { InputContract } from "../../foundation/input-contract";
import type { Vector } from "../../foundation/vector";
import { GameState } from "../game-state/game-state.entry";
import { CombatUpdater } from "./combat-update";
import { DiplomacyUpdater } from "./diplomacy-update";
import { MilitaryUpdater } from "./military-update";
import { TileUpdater } from "./tile-update";

export class GameUpdate {
    private timeSinceTick: number;

    private diplomacyUpdater: DiplomacyUpdater;
    private militaryUpdater: MilitaryUpdater;
    private combatUpdater: CombatUpdater;
    private tileUpdater: TileUpdater;

    public constructor() {
        this.timeSinceTick = 0;

        this.diplomacyUpdater = new DiplomacyUpdater();
        this.militaryUpdater = new MilitaryUpdater();
        this.combatUpdater = new CombatUpdater();
        this.tileUpdater = new TileUpdater();
    }

    public initiateListeners(input: InputContract) {
        input.addEventListener(("generic_select"), () => {
            const hoveredTile: Vector|null = this.tileUpdater.getHoveredTile();
            const selectedTile: Vector|null = this.tileUpdater.getSelectedTile();

            if (hoveredTile && selectedTile?.equals(hoveredTile)) { // selected tile pressed
                this.tileUpdater.setSelectedTile(null);

                input.emitEvent("troop_select", hoveredTile);
            } else if (hoveredTile) { // non-selected tile pressed
                this.militaryUpdater.setSelectedTroop(null);

                this.tileUpdater.setSelectedTile(hoveredTile);
            }
        });
    }

    public update(gameState: GameState, deltaTime: number) {
        const isPaused = gameState.paused;
        const hasTimeIntervalPassed = () => this.timeSinceTick >= gameState.getTickInterval();

        if (!isPaused && hasTimeIntervalPassed()) {
            this.tick(gameState);
            this.timeSinceTick = 0;
        } else if (!isPaused) {
            this.timeSinceTick += deltaTime;
        }
    }

    public tick(gameState: GameState) {
        this.diplomacyUpdater.tick(gameState);
        this.militaryUpdater.tick(gameState);
        this.combatUpdater.tick(gameState);
        this.tileUpdater.tick(gameState);
    }
}