import { Rectangle } from "@global/foundation/rectangle"
import { SPRITES } from "./asset-sprite-data";
import { TERRAIN_TO_SPRITE_LABEL } from "./asset-terrain";

export class AssetManager {
    private sheetsMap: Map<string, string>;

    public constructor() {
        this.sheetsMap = new Map<string, string>();

        this.sheetsMap.set("tiles", "assets/tiles.png");
    }

    public getSheetPaths(): readonly string[] {
        const paths: MapIterator<string> = this.sheetsMap.values();

        return Array.from(paths);
    }

    public hasLabel(label: string): boolean {
        const labels: readonly string[] = this.getSpriteLabels();

        return labels.some(otherLabel => otherLabel === label);
    }

    /**
     * Gets a proper label from a simpler name, eg forest -> tile_forest
     */
    public getLabelFromName(name: string): string {
        try {
            return TERRAIN_TO_SPRITE_LABEL[name];
        } catch (error) {
            throw new Error("no sprite of terrain " + name + "\n" + error);
        }
    }

    public getSpriteLabels(): readonly string[] {
        return Object.keys(SPRITES);
    }

    public getSpritePath(label: string): string {
        try {
            return SPRITES[label].path;
        } catch (error) {
            throw new Error("no sprite of label " + label + "\n" + error);
        }
    }

    public getSpriteBoundaries(label: string): Rectangle {
        try {
            return SPRITES[label].area;
        } catch (error) {
            throw new Error("no sprite of label " + label + "\n" + error);
        }
    }
}