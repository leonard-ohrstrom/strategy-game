import { Rectangle } from "../foundation/rectangle";
import { Vector } from "../foundation/vector";
import { GameState } from "../game/game-state/game-state.entry";
import { AssetManager } from "./asset-manager";
import { Camera } from "./camera";
import { COUNTRY_COLORS } from "./country-visuals";

export type RenderOrder = {
    texture: string,
    target: Rectangle,
    color?: string,
    alpha?: number,
    blend?: string
}

function makeRenderOrder(texture: string, target: Rectangle, color?: string, alpha?: number, blend?: string): RenderOrder {
    return {
        texture: texture,
        target: target,
        color: color,
        alpha: alpha,
        blend: blend
    };
}

export class RenderPlanner {
    private assetManager: AssetManager;

    private detail: number; // how many tiles to skip. 1: draw every tile, 2: draw every other tile, 3: draw every third tile, etc

    public constructor(assetManager: AssetManager) {
        this.assetManager = assetManager;

        this.detail = 1;
    }

    private getScreenDimensions(): Vector {
        return new Vector(window.innerWidth, window.innerHeight);
    }

    private getScreenCentre(): Vector {
        return this.getScreenDimensions().scale(0.5).round();
    }

    /// PLAN TILE RENDER UTILITIES ///

    /**
     * Calculates target boundaries for a texture to be rendered as a tile on a hexagonal grid
     * @param gridTile texture used for the grid's tiles
     * @param texture texture to be rendered on tile
     * @param position Vector representing coordinate (not pixel!) of grid on the grid to render texture on, starting from (0, 0)
     * @param offset (optional) Vector representing how much to offset the texture
     * @returns Rectangle representing the texture as a tile on a map grid
     */
    private renderOnGrid(gridTile: string, texture: string, position: Vector, offset: Vector = new Vector(0, 0)): Rectangle {
        const tileDimension: Rectangle = this.assetManager.getSpriteBoundaries(gridTile);
        const startX = tileDimension.width * position.x + offset.x;
        const startY = tileDimension.height * position.y + offset.y;

        const textureDimension: Rectangle = this.assetManager.getSpriteBoundaries(texture);
        const textureHeightToWidth = textureDimension.height / textureDimension.width;
        const scaledHeight = tileDimension.width * textureHeightToWidth; // how tall we want our image to be to avoid stretching while fitting inside by x

        let targetDimensions: Rectangle;
        const isEvenLayer = position.y % (2 * this.detail) === 0;

        if (isEvenLayer) {
            targetDimensions = Rectangle.byPoint(
                startX,
                startY * 0.75 - scaledHeight,
                startX + tileDimension.width * this.detail,
                startY * 0.75 + (this.detail - 1) * scaledHeight
            );
        } else {
            targetDimensions = Rectangle.byPoint(
                startX + 0.5 * tileDimension.width * this.detail,
                startY * 0.75 - scaledHeight,
                startX + 1.5 * tileDimension.width * this.detail,
                startY * 0.75 + (this.detail - 1) * scaledHeight
            );
        }

        return targetDimensions;
    }

    private getBaseRender(x: number, y: number, terrain: string): RenderOrder {
        const terrainLabel: string = this.assetManager.getLabelFromName(terrain);

        const target: Rectangle = this.renderOnGrid("tile", terrainLabel, new Vector(x, y));

        return makeRenderOrder(terrainLabel, target);
    }

    private getDetailRender(x: number, y: number, terrain: string): RenderOrder|undefined {
        const detailLabel = terrain + "_detail";

        if (!this.assetManager.hasLabel(detailLabel)) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", detailLabel, new Vector(x, y));

        return makeRenderOrder(detailLabel, target);
    }

    private getOwnerRender(x: number, y: number, ownerTag: string|null): RenderOrder|undefined {
        if (!ownerTag) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", "tile_owner", new Vector(x, y));
        const ownerColor = COUNTRY_COLORS[ownerTag];

        return makeRenderOrder("tile_owner", target, ownerColor, 0.33);
    }

    private getOccupationRender(x: number, y: number, ownerTag: string|null, controllerTag: string|null): RenderOrder|undefined {
        if (!controllerTag || ownerTag === controllerTag) {
            return undefined;
        }
        const target: Rectangle = this.renderOnGrid("tile", "tile_occupied", new Vector(x, y));
        const occupantColor = COUNTRY_COLORS[controllerTag];

        return makeRenderOrder("tile_occupant", target, occupantColor, 0.67);
    }

    private getTroopRender(x: number, y: number, troops: readonly number[]): RenderOrder|undefined {
        if (troops.length == 0) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", "troop", new Vector(x, y));

        return makeRenderOrder("infantry", target);
    }

    /// TILE CULLING

    /**
     * **Tiles may be out of bounds, use method GetCornerTiles instead**
     */
    private getRawCornerTiles(camera: Camera): { start: Vector, end: Vector } {
        const windowSize = this.getScreenDimensions();

        let displayedArea: Rectangle = new Rectangle(0, 0, windowSize.x, windowSize.y); // area on display (by definition from origin to the user's window's dimensions)
        displayedArea = this.antiZoomAndOffsetTarget(displayedArea, camera); // area displayed by global position instead
    
        const tileDimensions: Rectangle = this.assetManager.getSpriteBoundaries("tile");
        const tileWidth = tileDimensions.width; // pixel per tileX
        const tileHeight = tileDimensions.height * 0.75; // pixel per tileY (0.75 for hexagonal grid layout, they are crammed!)

        const startX = Math.floor(displayedArea.x / tileWidth); // pixel start / pixel per tileX = start tileX
        const startY = Math.floor(displayedArea.y / tileHeight); // pixel start / pixel per tileY = start tileY
        const start = new Vector(startX, startY);

        const cornerPixelX = displayedArea.x + displayedArea.width;
        const cornerPixelY = displayedArea.y + displayedArea.height;
        const endX = Math.floor(cornerPixelX / tileWidth); // pixel end / pixel per tileX = end tileX
        const endY = Math.floor(cornerPixelY / tileWidth); // pixel end / pixel per tileX = end 
        const end = new Vector(endX, endY);

        return { start, end };
    }

   /**
    * *Method ensures tiles are not out of bounds.*
    * @param margin tiles of margin (not pixels!)
    * @returns Top-left corner and bottom-right corner of tiles that can be seen on screen
    */
    private getCornerTiles(margin: number, mapWidth: number, mapHeight: number, camera: Camera): { start: Vector, end: Vector } {
        const corners = this.getRawCornerTiles(camera);

        let startX = corners.start.x - margin;
        let startY = corners.start.y - margin;

        startX = Math.max(0, startX);
        startY = Math.max(0, startY);

        startX = Math.floor(startX / this.detail) * this.detail; // ensure we start on multiple of detail
        startY = Math.floor(startY / this.detail) * this.detail; // ensure we start on multiple of detail

        const start = new Vector(startX, startY);

        let endX = corners.end.x + margin;
        let endY = corners.end.y + margin;

        endX = Math.min(endX, mapWidth - 1);
        endY = Math.min(endX, mapHeight - 1);

        endX = Math.ceil(endX / this.detail) * this.detail;
        endY = Math.ceil(endY / this.detail) * this.detail;

        const end = new Vector(endX, endY);

        return { start, end };
    }

    /// CAMERA INTEGRATION METHODS ///

    private scaleByFocalPoint(shape: Rectangle, focalPoint: Vector, factor: number): Rectangle {
        shape = shape.translate(-focalPoint.x, -focalPoint.y); // translate shape such that focal point is on origin

        shape = shape.scale(factor); // scale the shifted shape around origin

        shape = shape.translate(focalPoint.x, focalPoint.y); // shift back such that focal point is back on original coordinates

        return shape; // return the scaled shape
    }

    /// DOES NOT MUTATE
    protected zoomAndOffsetTarget(target: Rectangle, camera: Camera): Rectangle {
        // displace by x, y
        target = target.translate(-camera.pos().x, -camera.pos().y);
        // zoom in
        target = this.scaleByFocalPoint(target, this.getScreenCentre(), camera.zoom());

        return target;
    }

    /// DOES NOT MUTATE
    protected antiZoomAndOffsetTarget(source: Rectangle, camera: Camera): Rectangle {
        source = this.scaleByFocalPoint(source, this.getScreenCentre(), 1 / camera.zoom()); // unzoom
        source = source.translate(camera.pos().x, camera.pos().y); // unoffset

        return source;
    }

    /// PLANNING RENDER ///

    public planStateRender(gameState: GameState, camera: Camera): RenderOrder[] {
        const renderQueue: RenderOrder[] = [];

        // declare render groups
        const baseRenders: RenderOrder[] = [];
        const detailRenders: RenderOrder[] = [];
        const ownerRenders: RenderOrder[] = [];
        const occupationRenders: RenderOrder[] = [];
        const troopRenders: RenderOrder[] = [];

        // generate renders of tiles visible on screen
        const margin: number = 2; // 2 tiles margin
        const renderTiles = this.getCornerTiles(margin, gameState.tiles.width, gameState.tiles.height, camera);
        for (let x = renderTiles.start.x; x <= renderTiles.end.x; x++) {
            for (let y = renderTiles.start.y; y <= renderTiles.end.y; y++) {
        // for (let x = 0; x <= 256; ++x) {
        //     for (let y = 0; y <= 256; ++y) {
                const tileData = gameState.tiles.getTile(x, y);
                // ground
                baseRenders.push(this.getBaseRender(x, y, tileData.terrain));
                const detailRender: RenderOrder|undefined = this.getDetailRender(x, y, tileData.terrain)
                if (detailRender) detailRenders.push(detailRender);

                // political
                const ownerRender: RenderOrder|undefined = this.getOwnerRender(x, y, tileData.owner);
                if (ownerRender) ownerRenders.push(ownerRender);
                const occcupantRender: RenderOrder|undefined = this.getOccupationRender(x, y, tileData.owner, tileData.controller);
                if (occcupantRender) occupationRenders.push(occcupantRender);

                // troop
                const troopRender: RenderOrder|undefined = this.getTroopRender(x, y, tileData.units);
                if (troopRender) troopRenders.push(troopRender);
            }
        }

        // push render groups onto queue in order
        renderQueue.push(...baseRenders);
        renderQueue.push(...detailRenders);
        // renderQueue.push(...ownerRenders);
        renderQueue.push(...occupationRenders);
        renderQueue.push(...troopRenders);

        // transform by camera state
        renderQueue.forEach(renderOrder => renderOrder.target = this.zoomAndOffsetTarget(renderOrder.target, camera));

        return renderQueue;
    }
}