import { CountryManager } from "./countries/country.entry";
import { TileManager } from "./tile-map/tile-map.entry";
import { TroopManager } from "./military/military.entry";
import { GameSpeedManager, type GameSpeedNumber } from "./game-speed";

export class GameState {
    public readonly countries: CountryManager;
    public readonly tiles: TileManager;
    public readonly troops: TroopManager;

    public paused: boolean;
    public speed: GameSpeedNumber;
    private readonly gameSpeedManager: GameSpeedManager;

    private constructor(countryManager: CountryManager, tileManager: TileManager) {
        this.countries = countryManager;
        this.tiles = tileManager;
        this.troops = new TroopManager();

        this.paused = false; // TOFIX: Initialize as true when input is fixed (game can be unpaused)
        this.gameSpeedManager = new GameSpeedManager();
        this.speed = 3;
    }

    public static async create(): Promise<GameState> {
        const countryManager = await CountryManager.create("./data/countries/countries.json", "./data/countries/country_config.ini");

        const tileManager = await TileManager.create("/data/tile-map/1936-tile.json");

        return new GameState(countryManager, tileManager);
    }

    public getTickInterval(): number {
        return this.gameSpeedManager.getTickInterval(this.speed);
    }
}