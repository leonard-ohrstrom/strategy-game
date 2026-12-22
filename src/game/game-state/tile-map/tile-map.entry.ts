import { FileHandler } from "@global/foundation/file-handler";
import type { Vector } from "@global/foundation/vector";
import { PathingManager } from "./pathing";
import { Tile } from "./tile";
import { uiEventBus } from "@global/listeners/ui-bus/ui-bus.entry";

type TileRecord = {
    readonly "terrain": string,
    readonly "owner": string | null,
    readonly "controller": string | null,
}

type JSONTile = {
    "terrainValue": string
    "ownerValue": string|null,
    "controllerValue": string|null,
}

function parseJSONTile(jTile: JSONTile): Tile {
    return new Tile(jTile.terrainValue, jTile.ownerValue, jTile.controllerValue);
}

function makeTileRecord(terrain: string, owner: string | null, controller: string | null): TileRecord {
    return {
        "terrain": terrain,
        "owner": owner,
        "controller": controller
    }
}

export class TileManager {
    private readonly tileGrid: Tile[][];
    public readonly width: number;
    public readonly height: number;

    private pather: PathingManager;

    private initiateGodListeners() {
        uiEventBus.addGodHandler("read_tile", arg => {
            const point = arg[0];
            console.log(this.getTile(point.x, point.y));
        });

        uiEventBus.addGodHandler("set_owner", arg => {
            const point = arg[0];
            let tag: string|null = arg[1];

            if (tag === "") {
                tag = null;
            }

            this.tileGrid[point.x][point.y].transferOwnership(tag);
        });

        uiEventBus.addGodHandler("set_controller", arg => {
            const point = arg[0];
            const tag = arg[1];

            this.tileGrid[point.x][point.y].setController(tag);
        });
    }

    private constructor(tileGrid: Tile[][]) {
        this.tileGrid = tileGrid;

        this.width = tileGrid.length;
        this.height = tileGrid[0]?.length ?? 0;

        this.pather = new PathingManager(tileGrid);

        this.initiateGodListeners();
    }

    public static async create(tileDataPath: string): Promise<TileManager> {
        const jsonGrid: JSONTile[][] = await FileHandler.readJSON(tileDataPath);

        const tileGrid: Tile[][] = [];
        for (let x = 0; x < jsonGrid.length; x++) {
            tileGrid[x] = [];
            for (let y = 0; y < jsonGrid[x].length; y++) {
                tileGrid[x][y] = parseJSONTile(jsonGrid[x][y]);
            }
        }

        const tileManager = new TileManager(tileGrid);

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

        const terrainValue = tile.getTerrain();
        const ownerValue = tile.getOwner();
        const controllerValue = tile.getController();

        return makeTileRecord(terrainValue, ownerValue, controllerValue);
    }

    public getPath(start: Vector, end: Vector): readonly Vector[] | null {
        return this.pather.getPath(start, end, () => true, 0);
    }
}