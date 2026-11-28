import { FileHandler } from "../../../foundation/file-handler";
import type { Vector } from "../../../foundation/vector";
import { PathingManager } from "./pathing";
import { Tile } from "./tile";

type TileRecord = {
    readonly "terrain": string,
    readonly "owner": string | null,
    readonly "controller": string | null,
    readonly "units": readonly number[]
}

type JSONTile = {
    "ownerValue": string|null,
    "controllerValue": string|null,
    "unitIDsValue": number[],
    "terrainValue": string
}

function parseJSONTile(jTile: JSONTile): Tile {
    return new Tile(jTile.terrainValue, jTile.controllerValue, jTile.ownerValue, jTile.unitIDsValue);
}

function makeTileRecord(terrain: string, owner: string | null, controller: string | null, units: readonly number[]): TileRecord {
    return {
        "terrain": terrain,
        "owner": owner,
        "controller": controller,
        "units": units
    }
}

export class TileManager {
    private readonly tileGrid: Tile[][];
    public readonly width: number;
    public readonly height: number;

    private pather: PathingManager;

    private constructor(tileGrid: Tile[][]) {
        this.tileGrid = tileGrid;

        this.width = tileGrid.length;
        this.height = tileGrid[0]?.length ?? 0;

        this.pather = new PathingManager(tileGrid);
    }

    public static async create(tileDataPath: string): Promise<TileManager> {
        const jGrid: JSONTile[][] = await FileHandler.readJSON(tileDataPath);

        // parse JSONTile[][] -> Tile[][]
        const tGrid: Tile[][] = [];
        for (let x = 0; x < jGrid.length; x++) {
            tGrid[x] = [];

            for (let y = 0; y < jGrid[x].length; y++) {
                tGrid[x][y] = parseJSONTile(jGrid[x][y]);
            }
        }

        const tileManager: TileManager = new TileManager(tGrid);

        return tileManager;
    }

    public getTile(x: number, y: number): TileRecord {
        if (x < 0 || x >= this.width) {
            throw new Error("x out of bounds");
        } else if (y < 0 || y >= this.height) {
            throw new Error("y out of bounds");
        }

        const tile = this.tileGrid[x][y];

        if (!(tile instanceof Tile)) {
            throw new Error("non tile instance");
        }

        const terrainValue = tile.terrain;
        const ownerValue = tile.owner;
        const controllerValue = tile.controller;
        const unitsValue = tile.units;

        return makeTileRecord(terrainValue, ownerValue, controllerValue, unitsValue);
    }

    public getPath(start: Vector, end: Vector): readonly Vector[] | null {
        return this.pather.getPath(start, end, (t: Tile) => true, 0);
    }
}