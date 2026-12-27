import Phaser from 'phaser';
import { PLACES } from '../places';
import { makePersonTexture, makeSharedTextures } from '../render/art';

/** Paints every pixel-art texture once, then opens the menu. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    makeSharedTextures(this);
    for (const place of PLACES) for (const [id, person] of Object.entries(place.people)) makePersonTexture(this, place.id, id, person);
    this.textures.each((t) => t.setFilter(Phaser.Textures.FilterMode.NEAREST), this);
    // wait for the pixel font so the first screen isn't drawn in a fallback font
    const go = () => this.scene.start('Menu');
    document.fonts.load('8px "Press Start 2P"').then(go, go);
  }
}
