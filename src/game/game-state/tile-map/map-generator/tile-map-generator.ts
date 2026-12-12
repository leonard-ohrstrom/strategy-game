import { Tile } from "../tile"

export function makeTileMap(terrains: string[][], owners?: string[][], controllers?: string[][], unitIDs?: (number[])[][]): Tile[][] {
    const tileMap: Tile[][] = [];
    for (let x = 0; x < terrains.length; x++) {
        tileMap[x] = [];
        for (let y = 0; y < terrains[x].length; y++) {
            let terrain: string;
            let owner: string|null;
            let controller: string|null;
            let units: number[];

            terrain = terrains[x][y];

            if (terrain !== "water") {
                owner = owners?.[x][y] ?? null;
                controller = controllers?.[x][y] ?? null;
            } else {
                owner = null;
                controller = null;
            }

            units = unitIDs?.[x][y] ?? [];

            tileMap[x][y] = new Tile(terrain, owner, controller, units);
        }
    }

    return tileMap;
}