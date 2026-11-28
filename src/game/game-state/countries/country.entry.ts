import { FileHandler } from "../../../foundation/file-handler.ts";
import { Country } from "./country.ts";

type CountryRecord = {
    readonly "tag": string
    readonly "name": string,
    readonly "color": string
};

function makeCountryRecord(tag: string, name: string, color: string): CountryRecord {
    return {
        "tag": tag,
        "name": name,
        "color": color
    };
}

type CountryProperty = "name" | "color";
type CountryData = Record<CountryProperty, string>
type CountryConfig = Record<string, CountryData>

export class CountryManager {
    private readonly countries: Map<string, Country>;

    private constructor() {
        this.countries = new Map<string, Country>();
    }

    private async load(tagsJSONPath: string, configsINIPath: string): Promise<void> {
        const countryTags: string[] = await FileHandler.readJSON(tagsJSONPath);
        const countryData: CountryConfig = await FileHandler.readINI(configsINIPath);

        for (const tag of countryTags) {
            const nameValue = countryData[tag]['name'];
            const colorValue = countryData[tag]['color'];
            const country = new Country(tag, nameValue, colorValue);

            this.countries.set(tag, country);configsINIPath
        }
    }

    public static async create(tagsJSONPath: string, configsINIPath: string): Promise<CountryManager> {
        const countryManager = new CountryManager();

        await countryManager.load(tagsJSONPath, configsINIPath);

        return countryManager;
    }

    public addTag(tag: string, name: string, color: string): void {
        if (this.countries.has(tag)) {
            throw new Error ("tag " + tag + " already taken");
        }

        const country = new Country(tag, name, color);

        this.countries.set(tag, country);
    }

    public deleteTag(tag: string): void {
        const wasDeleted: boolean = this.countries.delete(tag);

        if (!wasDeleted) {
            throw new Error("tag " + tag + " does not exist");
        }
    }

    private getCountryClass(tag: string): Country {
        const country = this.countries.get(tag);

        if (country === undefined) {
            throw new Error("missing tag " + tag);
        }

        return country;
    }

    public setName(tag: string, newName: string) {
        const country = this.getCountryClass(tag);

        country.name = newName;
    }

    public setColor(tag: string, newColor: string) {
        const country = this.getCountryClass(tag);

        country.color = newColor;
    }

    public getCountry(tag: string): CountryRecord {
        const country = this.getCountryClass(tag);

        const name = country.name;
        const color = country.color;

        return makeCountryRecord(tag, name, color);
    }
}