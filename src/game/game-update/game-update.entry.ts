import { gameEventBus } from "@global/listeners/game-bus/game-event-bus.entry";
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

    public update(gameState: GameState, deltaTime: number) {
        const isPaused = gameState.paused;
        const hasTimeIntervalPassed = () => this.timeSinceTick >= gameState.getTickInterval();

        if (!isPaused && hasTimeIntervalPassed()) {
            this.tick(gameState);
            gameEventBus.emitGameEvent("new_date", gameState.getDate());
            this.timeSinceTick = 0;
        } else if (!isPaused) {
            this.timeSinceTick += deltaTime;
        }
    }

    public tick(gameState: GameState) {
        gameState.incrementDate();
        this.diplomacyUpdater.tick(gameState);
        this.militaryUpdater.tick(gameState);
        this.combatUpdater.tick(gameState);
        this.tileUpdater.tick(gameState);
    }
}