export class Country {
    public readonly tag: string;
    public name: string;
    public color: string; // HEX

    public constructor(tag: string, name: string, color: string) {
        this.tag = tag;
        this.name = name;
        this.color = color;
    }
}