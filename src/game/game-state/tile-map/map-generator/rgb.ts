export class RGB {
    private r: number;
    private g: number;
    private b: number;

    private areColorsInRange(values: number|readonly number[]): boolean {
        if (typeof values === "number") {
            values = [values];
        }

        return values.every(value => value >= 0 && value <= 255);
    }

    public constructor(red: number, green: number, blue: number) {
        if (!this.areColorsInRange([red, green, blue])) {
            throw new Error(`Invalid arguments (${red}, ${green}, ${blue})`);
        }

        this.r = red;
        this.g = green;
        this.b = blue;
    }

    get red(): number {
        return this.r;
    }

    get green(): number {
        return this.g;
    }

    get blue(): number {
        return this.b;
    }

    set red(value: number) {
        if (this.areColorsInRange(value)) {
            this.r = value;
        } else {
            throw new Error("color out of bounds");
        }
    }

    set green(value: number) {
        if (this.areColorsInRange(value)) {
            this.g = value;
        } else {
            throw new Error("color out of bounds");
        }
    }

    set blue(value: number) {
        if (this.areColorsInRange(value)) {
            this.b = value;
        } else {
            throw new Error("color out of bounds");
        }
    }

    private boundColor(value: number): number {
        return Math.min(Math.max(0, value), 255);
    }

    public add(color: RGB): RGB {
        const red = this.boundColor(this.red + color.red);
        const green = this.boundColor(this.green + color.green);
        const blue = this.boundColor(this.blue + color.blue);

        return new RGB(red, green, blue);
    }

    public distance(color: RGB): number {
        return Math.hypot(
            this.red - color.red,
            this.green - color.green,
            this.blue - color.blue
        );
    }

    public toString(): string {
        return `RGB(${this.red}, ${this.green}, ${this.blue})`;
    }

    public static fromString(rgbString: string): RGB {
        const values: string[] = rgbString
            .slice(rgbString.indexOf("(") + 1, rgbString.indexOf(")")) // inside parentheses
            .split(","); // split at commas

        if (values.length !== 3) {
            throw new Error("could not parse string");
        }

        const [red, green, blue] = values.map(value => Number(value.trim()));

        return new RGB(red, green, blue);
    }

    public static fromTuple(rgbTuple: [number, number, number]): RGB {
        return new RGB(...rgbTuple);
    }
}