export class Color {
  private static readonly WHITE = new Color('white');
  private static readonly BLACK = new Color('black');

  private constructor(private readonly value: 'white' | 'black') {}

  static get White(): Color {
    return Color.WHITE;
  }

  static get Black(): Color {
    return Color.BLACK;
  }

  isWhite(): boolean {
    return this.value === 'white';
  }

  isBlack(): boolean {
    return this.value === 'black';
  }

  opposite(): Color {
    return this.isWhite() ? Color.Black : Color.White;
  }

  equals(other: Color): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }

  static fromString(value: string): Color {
    switch (value.toLowerCase()) {
      case 'white':
        return Color.White;
      case 'black':
        return Color.Black;
      default:
        throw new Error(`Invalid color: ${value}`);
    }
  }
}
