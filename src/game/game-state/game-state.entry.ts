import { CountryManager } from "./countries/country.entry";
import { TileManager } from "./tile-map/tile-map.entry";
import { TroopManager } from "./military/military.entry";
import { GAME_SPEED_INTERVALS, type GameSpeedNumber } from "./game-speed";
import { gameEventBus } from "@global/listeners/game-bus/game-event-bus.entry";
import { actionEventBus } from "@global/listeners/action-bus/action-bus.entry";

export class GameState {
    public readonly countries: CountryManager;
    public readonly tiles: TileManager;
    public readonly troops: TroopManager;

    public paused: boolean;
    public speed: GameSpeedNumber;

    private date: Date;
    private hour: number;

    private constructor(countryManager: CountryManager, tileManager: TileManager) {
        this.countries = countryManager;
        this.tiles = tileManager;
        this.troops = new TroopManager();

        this.paused = true;
        this.speed = 1;

        this.date = new Date("1936-01-01");
        this.hour = 0;

        // set web UI date
        gameEventBus.emitGameEvent("new_date", this.getDate());
        gameEventBus.emitGameEvent("new_speed", this.speed);
    }

    public incrementDate(): void {
        this.hour += 1;
        if (this.hour >= 24) {
            this.date.setDate(this.date.getDate() + 1);
            this.hour = 0;
        }
        gameEventBus.emitGameEvent("new_date", this.getDate());
    }

    public getDate(): string {
        let hour: string;
        if (this.hour < 10) {
            hour = `0${this.hour}:00`;
        } else {
            hour = `${this.hour}:00`;
        }
        const day: string = this.date.toLocaleDateString("en-GB", { day: "numeric" });
        const month: string = this.date.toLocaleDateString("en-GB", { month: "short" });
        const year: string = this.date.toLocaleDateString("en-GB", { year: "numeric" });

        return `${hour}, ${day} ${month}, ${year}`;
    }

    public initListeners(): void {
        actionEventBus.addGenericListener("pause_toggle", () => {
            this.paused = !this.paused;
            if (this.paused) {
                gameEventBus.emitGameEvent("game_paused", undefined);
            } else {
                gameEventBus.emitGameEvent("game_unpaused", undefined);
            }
        });

        actionEventBus.addGenericListener("decrease_time_speed", () => {
            this.speed = Math.max(1, this.speed - 1) as GameSpeedNumber;
            gameEventBus.emitGameEvent("new_speed", this.speed);
        });

        actionEventBus.addGenericListener("increase_time_speed", () => {
            this.speed = Math.min(5, this.speed + 1) as GameSpeedNumber;
            gameEventBus.emitGameEvent("new_speed", this.speed);
        });
    }

    public static async create(): Promise<GameState> {
        const countryManager = await CountryManager.create("data/countries/countries.json", "data/countries/country_config.ini");

        const tileManager = await TileManager.create("data/tile-map/1936.json");

        return new GameState(countryManager, tileManager);
    }

    public getTickInterval(): number {
        return GAME_SPEED_INTERVALS[this.speed];
    }
}