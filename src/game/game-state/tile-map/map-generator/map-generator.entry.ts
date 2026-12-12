// npx tsx src/game/game-state/tile-map/map-generator/grid-by-image-generator.ts

import sharp, { type OutputInfo } from "sharp";
import { Rectangle } from "@global/foundation/rectangle";
import { Vector } from "@global/foundation/vector";
import { RGB } from "./rgb";
import { makeTileMap } from "./tile-map-generator";
import type { Tile } from "../tile";
import { writeFileSync } from "node:fs";

type ColorAssociation =
{
    label: string,
    color: string
};

/**
 * What image to process and what string to associate with which colors
 */
type ImageContext =
{
    imgPath: string,
    imgDimensions: Vector,
    imgPortion: Rectangle,
    associations: ColorAssociation[]
};

function closetColor(baseColor: RGB, colors: RGB[]): RGB {
    let lowestDistance: number = Infinity;
    let closestColor: RGB = baseColor;

    colors.forEach((comparedColor: RGB) => {
        const distance = baseColor.distance(comparedColor);

        if (distance < lowestDistance) {
            lowestDistance = distance;
            closestColor = comparedColor;
        }
    });

    return closestColor;
}

type ImageBuffer = { data: Buffer<ArrayBuffer>, info: OutputInfo };
async function getImageBuffer(imagePath: string): Promise<ImageBuffer> {
    const { data, info } = await sharp(imagePath)
    .raw()
    .toBuffer({ resolveWithObject: true });

    return { data, info };
}

function readBufferPixel(imageBuffer: ImageBuffer, x: number, y: number): RGB {
    const data: Buffer<ArrayBuffer> = imageBuffer.data;
    const info: OutputInfo = imageBuffer.info;

    const bufferIndex = (y * info.width + x) * info.channels;

    const rgbValues: [number, number, number] = [data[bufferIndex], data[bufferIndex + 1], data[bufferIndex + 2]];

    return new RGB(...rgbValues);
}

/**
 * **Ensure pixels (including offset by samples) are not out of bounds before invoking.**
 */
function medianRGBSurroundingPixel(imageBuffer: ImageBuffer, x: number, y: number, samples: number): RGB {
    const surroundingColors: Map<string, number> = new Map<string, number>();
    for (let sampleX = x - samples; sampleX < x + samples; sampleX++) {
        for (let sampleY = y - samples; sampleY < y + samples; sampleY++) {
            const color: string = readBufferPixel(imageBuffer, sampleX, sampleY).toString();

            const colorCount: number = surroundingColors.get(color) ?? 0;

            surroundingColors.set(color, colorCount + 1);
        }
    }

    let mostFrequentRGB = "RGB(0, 0, 0)";
    let highestCount = -Infinity;
    surroundingColors.forEach((count, color) => {
        if (count > highestCount) {
            highestCount = count;
            mostFrequentRGB = color;
        }
    });

    return RGB.fromString(mostFrequentRGB);
}

/**
 * 
 * @param imageContext an imageContext (What image to process and what string to associate with which colors)
 * @param increment how many pixels to increment in x and y per step. > 0
 * @param samples how distant to look at surrounding pixels to get a points median RGB value. >= 0
 * @returns 
 */
async function generateGridFromImage(imageContext: ImageContext, increment: number, samples: number): Promise<string[][]> {
    console.log("generating map");
    const startPixelX: number = imageContext.imgPortion.x;
    const startPixelY: number = imageContext.imgPortion.y;

    const endPixelX: number = imageContext.imgPortion.width + startPixelX;
    const endPixelY: number = imageContext.imgPortion.height + startPixelY;

    const colors: RGB[] = imageContext.associations.map(association => RGB.fromString(association.color));

    const labels: string[] = imageContext.associations.map(association => association.label);

    const path: string = imageContext.imgPath;
    const imageBuffer = await getImageBuffer(path);

    const gridMap: string[][] = [];
    let gridX = 0;
    let gridY = 0;
    for (let pixelX = startPixelX + samples; pixelX < endPixelX - samples; pixelX += increment) {
        gridMap[gridX] = [];
        for (let pixelY = startPixelY + samples; pixelY < endPixelY - samples; pixelY += increment) {
            const color: RGB = medianRGBSurroundingPixel(imageBuffer, pixelX, pixelY, samples);
            const label = labels[colors.indexOf(closetColor(color, colors))];

            console.log(`${Math.round(((pixelX - startPixelX - samples) / (endPixelX - startPixelX - samples)) * 10000) / 100} %`); // percent done
            gridMap[gridX][gridY] = label;
            gridY++;
        }
        gridY = 0;
        gridX++;
    }

    return gridMap;
}

const plain_association: ColorAssociation = { label: "plain", color: "RGB(255, 129, 66)" };
const forest_association: ColorAssociation = { label: "forest", color: "RGB(89, 199, 85)" };
const hill_association: ColorAssociation = { label: "hill", color: "RGB(248, 255, 153)" };
const mountain_association: ColorAssociation = { label: "mountain", color:  "RGB(157, 192, 208)" };
const marsh_association: ColorAssociation = { label: "marsh", color: "RGB(76, 96, 35)" };
const jungle_association: ColorAssociation = { label: "jungle", color: "RGB(127, 191, 0)" };
const desert_association: ColorAssociation = { label: "desert", color: "RGB(255, 63, 0)" };
const snow_association: ColorAssociation = { label: "snow", color: "RGB(255, 255, 255)" };
const city_association: ColorAssociation = { label: "forest", color: "RGB(255, 129, 66)" }; // TODO
const water_association: ColorAssociation = { label: "water", color: "RGB(40, 83, 176)" };
const lake_association: ColorAssociation = { label: "water", color: "RGB(58, 91, 255)" }; // TODO

const terrainAssociations = 
[
    plain_association,
    forest_association,
    hill_association,
    mountain_association,
    marsh_association,
    jungle_association,
    desert_association,
    snow_association,
    city_association,
    water_association,
    lake_association
];

const sweden_association: ColorAssociation = { label: "SWE", color: "RGB(36, 132, 247)" };
const norway_association: ColorAssociation = { label: "NOR", color: "RGB(111, 71, 71)" };
const denmark_association: ColorAssociation = { label: "DEN", color: "RGB(153, 116, 93)" };
const finland_association: ColorAssociation = { label: "FIN", color: "RGB(205, 212, 228)" };
const estonia_association: ColorAssociation = { label: "EST", color: "RGB(50, 135, 175)" };
const latvia_association: ColorAssociation = { label: "LTV", color: "RGB(75, 77, 186)" };
const lithuania_association: ColorAssociation = { label: "LTH", color: "RGB(219, 219, 119)" };
const germany_association: ColorAssociation = { label: "GER", color: "RGB(102, 96, 87)" };
const poland_association: ColorAssociation = { label: "POL", color: "RGB(214, 102, 139)" };
const czechoslovakia_association: ColorAssociation = { label: "CZE", color: "RGB(54, 167, 156)" };
const austria_association: ColorAssociation = { label: "AUT", color: "RGB(194, 198, 215)" };
const hungary_association: ColorAssociation = { label: "HUN", color: "RGB(249, 126, 98)" };
const romania_association: ColorAssociation = { label: "ROM", color: "RGB(215, 196, 72)" };
const yugoslavia_association: ColorAssociation = { label: "YUG", color: "RGB(72, 73, 126)" };
const bulgaria_association: ColorAssociation = { label: "BUL", color: "RGB(51, 155, 0)" };
const albania_association: ColorAssociation = { label: "ALB", color: "RGB(149, 45, 102)" };
const greece_association: ColorAssociation = { label: "GRE", color: "RGB(93, 181, 227)" };
const netherlands_association: ColorAssociation = { label: "NTH", color: "RGB(203, 138, 74)" };
const belgium_association: ColorAssociation = { label: "BEL", color: "RGB(193, 171, 8)" };
const luxembourg_association: ColorAssociation = { label: "LUX", color: "RGB(65, 175, 179)" };
const switzerland_association: ColorAssociation = { label: "SWI", color: "RGB(224, 5, 5)" };
const france_association: ColorAssociation = { label: "FRA", color: "RGB(57, 113, 228)" };
const italy_association: ColorAssociation = { label: "ITA", color: "RGB(67, 127, 63)" };
const britain_association: ColorAssociation = { label: "ENG", color: "RGB(242, 58, 73)" };
const ireland_association: ColorAssociation = { label: "IRE", color: "RGB(80, 159, 90)" };
const spain_association: ColorAssociation = { label: "SPA", color: "RGB(242, 205, 94)" };
const portugal_association: ColorAssociation = { label: "POR", color: "RGB(39, 116, 70)" };
const soviet_association: ColorAssociation = { label: "SOV", color: "RGB(130, 0, 0)" };
const turkey_association: ColorAssociation = { label: "TUR", color: "RGB(171, 190, 152)" };
const ethiopia_association: ColorAssociation = { label: "ETH", color: "RGB(99, 0, 181)" };
const saudi_arabia_association: ColorAssociation = { label: "SAU", color: "RGB(33, 99, 57)" };
const iran_association: ColorAssociation = { label: "IRN", color: "RGB(108, 204, 167)" };
const afghanistan_association: ColorAssociation = { label: "AFG", color: "RGB(64, 160, 167)" };
const australia_association: ColorAssociation = { label: "AUS", color: "RGB(57, 143, 97)" };
const new_zealand_association: ColorAssociation = { label: "NZE", color: "RGB(56, 56, 181)" };
const canada_association: ColorAssociation = { label: "CAN", color: "RGB(104, 39, 45)" };
const america_association: ColorAssociation = { label: "USA", color: "RGB(20, 133, 237)" };
const mexico_association: ColorAssociation = { label: "MEX", color: "RGB(104, 152, 83)" };
const cuba_association: ColorAssociation = { label: "CUB", color: "RGB(140, 65, 166)" };
const haiti_association: ColorAssociation = { label: "HAI", color: "RGB(174, 113, 113)" };
const dominican_republic_association: ColorAssociation = { label: "DCA", color: "RGB(152, 130, 191)" };
const guatemala_association: ColorAssociation = { label: "GUA", color: "RGB(72, 49, 112)" };
const el_salvador_association: ColorAssociation = { label: "SAL", color: "RGB(108, 101, 119)" };
const honduras_association: ColorAssociation = { label: "HON", color: "RGB(128, 145, 65)" };
const nicaragua_association: ColorAssociation = { label: "NIC", color: "RGB(146, 179, 191)" };
const costa_rica_association: ColorAssociation = { label: "COS", color: "RGB(152, 128, 43)" };
const panama_association: ColorAssociation = { label: "PAN", color: "RGB(114, 98, 142)" };
const colombia_association: ColorAssociation = { label: "COL", color: "RGB(222, 187, 91)" };
const venezuela_association: ColorAssociation = { label: "VEN", color: "RGB(255, 229, 181)" };
const ecuador_association: ColorAssociation = { label: "ECU", color: "RGB(249, 146, 98)" };
const peru_association: ColorAssociation = { label: "PER", color: "RGB(196, 189, 204)" };
const brazil_association: ColorAssociation = { label: "BRA", color: "RGB(76, 145, 63)" };
const bolivia_association: ColorAssociation = { label: "BOL", color: "RGB(204, 166, 108)" };
const paraguay_association: ColorAssociation = { label: "PAR", color: "RGB(60, 150, 150)" };
const chile_association: ColorAssociation = { label: "CHL", color: "RGB(155, 101, 107)" };
const argentina_association: ColorAssociation = { label: "ARG", color: "RGB(145, 157, 236)" };
const uruguay_association: ColorAssociation = { label: "URG", color: "RGB(141, 206, 128)" };
const japan_association: ColorAssociation = { label: "JAP", color: "RGB(255, 201, 178)" };
const manchuria_association: ColorAssociation = { label: "MAN", color: "RGB(255, 120, 71)" };
const mengjiang_association: ColorAssociation = { label: "MGJ", color: "RGB(185, 255, 152)" };
const tannu_tuva_association: ColorAssociation = { label: "TUV", color: "RGB(188, 58, 130)" };
const mongolia_association: ColorAssociation = { label: "MON", color: "RGB(108, 140, 42)" };
const sinkiang_association: ColorAssociation = { label: "SIN", color: "RGB(226, 226, 104)" };
const china_association: ColorAssociation = { label: "CHI", color: "RGB(40, 40, 140)" };
const tibet_association: ColorAssociation = { label: "TIB", color: "RGB(80, 100, 45)" };
const nepal_association: ColorAssociation = { label: "NEP", color: "RGB(181, 208, 255)" };
const bhutan_association: ColorAssociation = { label: "BHU", color: "RGB(226, 157, 72)" };
const thailand_association: ColorAssociation = { label: "TAI", color: "RGB(56, 47, 47)" };
const none_association: ColorAssociation = { label: "", color: "RGB(0, 0, 0)" };

const tagAssociations = 
[
    sweden_association,
    norway_association,
    denmark_association,
    finland_association,
    estonia_association,
    latvia_association,
    lithuania_association,
    germany_association,
    poland_association,
    czechoslovakia_association,
    austria_association,
    hungary_association,
    romania_association,
    yugoslavia_association,
    bulgaria_association,
    albania_association,
    greece_association,
    netherlands_association,
    belgium_association,
    luxembourg_association,
    switzerland_association,
    france_association,
    italy_association,
    britain_association,
    ireland_association,
    spain_association,
    portugal_association,
    soviet_association,
    turkey_association,
    ethiopia_association,
    saudi_arabia_association,
    iran_association,
    afghanistan_association,
    australia_association,
    new_zealand_association,
    canada_association,
    america_association,
    mexico_association,
    cuba_association,
    haiti_association,
    dominican_republic_association,
    guatemala_association,
    el_salvador_association,
    honduras_association,
    nicaragua_association,
    costa_rica_association,
    panama_association,
    colombia_association,
    venezuela_association,
    ecuador_association,
    peru_association,
    brazil_association,
    bolivia_association,
    paraguay_association,
    chile_association,
    argentina_association,
    uruguay_association,
    japan_association,
    manchuria_association,
    mengjiang_association,
    tannu_tuva_association,
    mongolia_association,
    sinkiang_association,
    china_association,
    tibet_association,
    nepal_association,
    bhutan_association,
    thailand_association,
    none_association
];

const geoImgContext: ImageContext =
{
    imgPath: "public/map-gen-resources/hoi4_geo.png",
    imgDimensions: new Vector(5631, 2047),
    imgPortion: new Rectangle(0, 0, 5631, 2047),
    associations: terrainAssociations
};

const polImgContext: ImageContext =
{
    imgPath: "public/map-gen-resources/hoi4_pol.png",
    imgDimensions: new Vector(5631, 2047),
    imgPortion: new Rectangle(0, 0, 5631, 2047),
    associations: tagAssociations
};

function writeJSONToPath(data: unknown, path: string): void {
    try {
        const json = JSON.stringify(data, null, 2);

        writeFileSync(path, json, "utf8");
    } catch(error) {
        throw new Error("could not write to " + path + "\n" + error);
    }
}

let terrain_grid: string[][];
terrain_grid = await generateGridFromImage(geoImgContext, 4, 2);
writeJSONToPath(terrain_grid, 'public/data/tile-map/1936_terrain.json');
console.log("geography map generated");

let owner_grid: string[][];
owner_grid = await generateGridFromImage(polImgContext, 4, 2);
writeJSONToPath(owner_grid, 'public/data/tile-map/1936_owner.json');
console.log("political map generated");

const combined_map: Tile[][] = makeTileMap(terrain_grid, owner_grid);
writeJSONToPath(combined_map, "public/data/tile-map/1936.json");