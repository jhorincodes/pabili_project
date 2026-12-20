type Kind = 'tap' | 'add' | 'remove' | 'ok' | 'meow';
export declare function prepareSfx(): void;
export declare function sfxEnabled(): boolean;
export declare function setSfxEnabled(v: boolean): void;
export declare function playSfx(kind: Kind): void;
/** Pick a sound from what the control says (aria-label or text). */
export declare function kindFor(el: HTMLElement): Kind;
export {};
