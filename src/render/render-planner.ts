import { Rectangle } from "@global/foundation/rectangle";
import { Vector } from "@global/foundation/vector";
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

    private mapRenderMode: "political"|"terrain"|"strategic";
    private detail: number; // renders per tiles, >= 1

    private camera: Camera;

    public constructor(assetManager: AssetManager, camera: Camera) {
        this.assetManager = assetManager;

        this.mapRenderMode = "strategic";
        this.detail = 1;

        this.camera = camera;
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
     * @param position grid coordinate (not screen pixel!) to render texture, starting from (0, 0)
     * @param offset (optional) how much to offset the texture
     * @returns Rectangle representing the texture as a tile on a map grid
     */
    private renderOnGrid(gridTile: string, texture: string, position: Vector, offset: Vector = new Vector(0, 0)): Rectangle {
        const tileDimension: Rectangle = this.assetManager.getSpriteBoundaries(gridTile);
        const startX = tileDimension.width * position.x + offset.x;
        const startY = tileDimension.height * position.y + offset.y;

        const textureDimension: Rectangle = this.assetManager.getSpriteBoundaries(texture);
        const textureHeightToWidth = textureDimension.height / textureDimension.width;
        const scaledHeight = tileDimension.width * textureHeightToWidth; // image height for fitting inside tile width without stretching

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
        const detailLabel = "tile_" + terrain + "_detail";

        if (!this.assetManager.hasLabel(detailLabel)) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", detailLabel, new Vector(x, y));

        return makeRenderOrder(detailLabel, target);
    }

    private getOwnerRender(x: number, y: number, ownerTag: string|null): RenderOrder|undefined {
        if (ownerTag === null || this.mapRenderMode === "terrain") {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", "tile_owner", new Vector(x, y));
        const ownerColor = COUNTRY_COLORS[ownerTag];

        let alpha;
        if (this.mapRenderMode === "strategic") alpha = 0.5;
        else if (this.mapRenderMode === "political") alpha = 1.0;

        return makeRenderOrder("tile_owner", target, ownerColor, alpha);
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
        if (troops.length === 0) {
            return undefined;
        }

        const target: Rectangle = this.renderOnGrid("tile", "troop", new Vector(x, y));

        return makeRenderOrder("troop", target);
    }

    /// TILE CULLING

    /**
     * **Tiles may be out of bounds, use method GetCornerTiles instead**
     */
    private getRawCornerTiles(): { start: Vector, end: Vector } {
        const windowSize = this.getScreenDimensions();

        let displayedArea: Rectangle = new Rectangle(0, 0, windowSize.x, windowSize.y); // area on display (by definition from origin to the user's window's dimensions)
        displayedArea = this.antiZoomAndOffsetTarget(displayedArea); // area displayed by global position instead
    
        const tileDimensions: Rectangle = this.assetManager.getSpriteBoundaries("tile");
        const tileWidth = tileDimensions.width; // pixel per tileX
        const tileHeight = tileDimensions.height * 0.75; // pixel per tileY (0.75 for hexagonal grid layout, they are crammed!)

        const startX = Math.floor(displayedArea.x / tileWidth); // pixel start / pixel per tileX = start tileX
        const startY = Math.floor(displayedArea.y / tileHeight); // pixel start / pixel per tileY = start tileY
        const start = new Vector(startX, startY);

        const cornerPixelX = displayedArea.x + displayedArea.width;
        const cornerPixelY = displayedArea.y + displayedArea.height;
        const endX = Math.floor(cornerPixelX / tileWidth); // pixel end / pixel per tileX = end tileX
        const endY = Math.floor(cornerPixelY / tileHeight); // pixel end / pixel per tileY = end tileY
        const end = new Vector(endX, endY);

        return { start, end };
    }

   /**
    * *Method ensures tiles are not out of bounds.*
    * @param margin tiles of margin (not pixels!)
    * @returns Top-left corner and bottom-right corner of tiles that can be seen on screen
    */
    private getCornerTiles(margin: number, mapWidth: number, mapHeight: number): { start: Vector, end: Vector } {
        const corners = this.getRawCornerTiles();

        let startX = corners.start.x - margin;
        let startY = corners.start.y - margin;

        startX = Math.floor(startX / this.detail) * this.detail; // ensure we start on multiple of detail
        startY = Math.floor(startY / this.detail) * this.detail; // ensure we start on multiple of detail

        startX = Math.max(0, startX);
        startY = Math.max(0, startY);

        const start = new Vector(startX, startY);

        let endX = corners.end.x + margin;
        let endY = corners.end.y + margin;

        endX = Math.min(endX, mapWidth - 1);
        endY = Math.min(endY, mapHeight - 1);

        endX = Math.floor(endX / this.detail) * this.detail; // ensure we end on multiple of detail
        endY = Math.floor(endY / this.detail) * this.detail; // ensure we end on multiple of detail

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
    private zoomAndOffsetTarget(target: Rectangle): Rectangle {
        // displace by x, y
        target = target.translate(-this.camera.pos().x, -this.camera.pos().y);
        // zoom in
        target = this.scaleByFocalPoint(target, this.getScreenCentre(), this.camera.zoom());

        return target;
    }

    /// DOES NOT MUTATE
    private antiZoomAndOffsetTarget(source: Rectangle): Rectangle {
        source = this.scaleByFocalPoint(source, this.getScreenCentre(), 1 / this.camera.zoom()); // unzoom
        source = source.translate(this.camera.pos().x, this.camera.pos().y); // unoffset

        return source;
    }

    private screenToWorldPosition(position: Vector): Vector {
        const positionRect = new Rectangle(position.x, position.y, 0, 0);
        const globalPositionRect = this.antiZoomAndOffsetTarget(positionRect);

        return new Vector(globalPositionRect.x, globalPositionRect.y);
    }

    public screenToTile(position: Vector): Vector {
        const globalPos = this.screenToWorldPosition(position);
        const tileDimensions = this.assetManager.getSpriteBoundaries("tile").factor(this.camera.zoom());

        const tileY = Math.floor(globalPos.y / (tileDimensions.height * 0.75));
        let tileX: number;
        if (tileY % 2 === 0) {
            tileX = Math.floor(globalPos.x / tileDimensions.width);
        } else {
            tileX = Math.floor(globalPos.x / tileDimensions.width - 0.5);
        }

        return new Vector(tileX, tileY);
    }

    /// PLANNING RENDER ///

    public planStateRender(gameState: GameState): RenderOrder[] {
        // set detail with respect to camera zoom
        const detailLimit = 5; // how many times we can zoom out before skipping
        this.detail = 1 / Math.min(1, this.camera.zoom() * 2 ** detailLimit);

        const renderQueue: RenderOrder[] = [];

        // declare render groups
        const baseRenders: RenderOrder[] = [];
        const detailRenders: RenderOrder[] = [];
        const ownerRenders: RenderOrder[] = [];
        const occupationRenders: RenderOrder[] = [];
        const troopRenders: RenderOrder[] = [];

        // generate renders of tiles visible on screen
        const margin: number = 2; // 2 tiles margin
        const renderTiles = this.getCornerTiles(margin, gameState.tiles.width, gameState.tiles.height);
        for (let x = renderTiles.start.x; x <= renderTiles.end.x; x += this.detail) {
            for (let y = renderTiles.start.y; y <= renderTiles.end.y; y += this.detail) {
                const tileData = gameState.tiles.getTile(x, y);
                try {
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
                } catch (error) {
                    console.error(`Failed planning render of tile(${x}, ${y}): ${tileData} \n ${error}`);
                    throw error;
                }
            }
        }

        // push render groups onto queue in order
        renderQueue.push(...baseRenders);
        renderQueue.push(...detailRenders);
        renderQueue.push(...ownerRenders);
        renderQueue.push(...occupationRenders);
        renderQueue.push(...troopRenders);

        // transform by camera state
        renderQueue.forEach(renderOrder => renderOrder.target = this.zoomAndOffsetTarget(renderOrder.target));

        return renderQueue;
    }
}