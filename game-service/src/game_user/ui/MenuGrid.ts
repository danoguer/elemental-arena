import { UI } from "../scenes/Preloader";

const MG_GAP_X = 0.2;
const MG_GAP_Y = 0.1;
const MG_TITLE_GAP = 5;

export class MenuGrid
{
  scene: Phaser.Scene;
  private backgrounds: Phaser.GameObjects.Image[];
  private overlay?: Phaser.GameObjects.Sprite[];
  private overlayOffsets?: {x: number, y: number}[];
  private titles?: Phaser.GameObjects.BitmapText[];
  private sizeItem: {w: number, h: number};
  private sizeGrid: {x: number, y: number};
  private gaps: {x: number, y: number};
  private center: {x: number, y: number};
  private itemCount: number;
  private isOn: boolean;
  private isInteractive: boolean;
  private callbackOnClick?: (index: number) => void;

  constructor(scene: Phaser.Scene, backLabel: string, widthItem: number, sizeGrid: {x: number, y: number}, center: {x: number, y: number})
  {
    this.scene = scene;
    this.backgrounds = [];
    this.sizeGrid = sizeGrid;
    this.itemCount = sizeGrid.x * sizeGrid.y;
    this.isOn = true;
    this.isInteractive = true;
    const imageSample = scene.add.image(0, 0, backLabel);
    const scale = widthItem / imageSample.width;
    imageSample.setScale(scale);
    imageSample.width *= scale;
    imageSample.height *= scale;
    this.sizeItem = {w: imageSample.width, h: imageSample.height};
    imageSample.destroy();
    this.gaps = {x: this.sizeItem.w * (MG_GAP_X + 1), y: this.sizeItem.h * (MG_GAP_Y + 1)};
    this.center = center;
    this.backgrounds = Array.from({length: sizeGrid.x * sizeGrid.y}, () => this.scene.add.image(-1000, -1000, backLabel).setScale(scale).setInteractive());
    this.placeImages();
  }

  setTitles(titles: string[], size: number)
  {
    this.setItemCount(titles.length);
    if (this.titles)
      this.titles.forEach((text) => text.destroy());
    this.titles = Array.from({length: titles.length}, (_, index) =>
      this.scene.add.bitmapText(-1000, -1000, UI.selectionFont, titles[index], size, 1)
        .setTint(UI.color_main)
        .setLetterSpacing(1));
    this.placeTitles();
  }

  setSprites(animations: Phaser.Animations.Animation[] = [], scale = 1,
    offsets?: {x: number, y: number}[], scales?: number[])
  {
    if (this.overlay)
      this.overlay.forEach((item) => item.destroy());
    this.overlay = animations.map((animation: Phaser.Animations.Animation, index: number) => {
      const frame = animation.frames[0];
      return this.scene.add.sprite(-1000, -1000, frame.textureKey, frame.frame.name)
        .setScale(scale * (scales?.[index] ?? 1))
        .play({key: animation.key, frameRate: 10});
    });
    this.overlayOffsets = offsets;
    this.placeOverlay();
  }

  setImages(imageLabels: string[])
  {
    this.setItemCount(imageLabels.length);
    if (this.overlay)
      this.overlay.forEach((item) => item.destroy());
    this.overlay = Array.from(imageLabels, (image: string, index: number) =>
      this.scene.add.sprite(-1000, -1000, image));
    const scale = this.sizeItem.w / this.overlay[0].width;
    this.overlay.forEach((image) => image.setScale(scale));
    this.overlayOffsets = Array(imageLabels.length).fill({x:0,y:0});
    this.placeOverlay();
  }

  setVisible(visible: boolean)
  {
    if (this.isOn !== visible)
      this.toggle();
  }

  toggle()
  {
    if (this.isOn)
      this.center.y -= 1000;
    else
      this.center.y += 1000;
    this.isOn = (this.isOn !== true);
    this.refresh();
  }

  setInteractive(isInteractive: boolean)
  {
    if (isInteractive === this.isInteractive)
      return ;
    this.isInteractive = isInteractive;
    if (this.isInteractive)
    {
      this.backgrounds.forEach((image, index) => {
        if (index >= this.itemCount)
        {
          image.removeAllListeners().disableInteractive();
          return;
        }
        image.setInteractive();
        if (this.callbackOnClick)
          image.on('pointerdown', () => this.callbackOnClick!(index));
      });
    }
    else
    {
      this.backgrounds.forEach((image) => image.removeAllListeners().disableInteractive());
    }
  }

  setCallbackOnClick(callback: (index: number) => void, context?: any)
  {
    this.callbackOnClick = callback.bind(context);
    this.backgrounds.forEach((item, index) => {
      item.removeAllListeners("pointerdown");
      if (index < this.itemCount)
        item.on('pointerdown', () => this.callbackOnClick!(index));
    });
  }

  stealItem(index: number, pos: {x: number, y: number})
  {
    if (index < 0 || index >= this.backgrounds.length)
      return ;
    this.setVisible(false);
    this.backgrounds[index].setPosition(pos.x, pos.y);
    if (this.titles)
    {
      const item = this.titles[index];
      item.setPosition(pos.x - item.width / 2, pos.y + this.sizeItem.h / 2 + MG_TITLE_GAP);
    }
    if (this.overlay)
      this.overlay[index].setPosition(pos.x + this.overlayOffsets![index].x, pos.y + this.overlayOffsets![index].y);
  }

  reset()
  {
    this.isOn = true;
    this.refresh();
  }

  getSize(): {x: number, y: number}
  {
    return {x: this.sizeItem.w, y: this.sizeItem.h};
  }

  private refresh()
  {
    this.placeImages();
    this.placeOverlay();
    this.placeTitles();
  }

  private placeImages()
  {
    this.backgrounds.forEach((background, index) =>
    {
      if (index >= this.itemCount)
      {
        background.setVisible(false);
        return;
      }
      const pos = this.getItemPosition(index);
      background.setVisible(true);
      background.setPosition(pos.x, pos.y);
    });
  }

  private placeOverlay()
  {
    if (!this.overlay || !this.overlayOffsets)
      return ;
    this.overlay.forEach((overlay, index) =>
    {
      if (index >= this.itemCount || index >= this.overlayOffsets!.length)
      {
        overlay.setVisible(false);
        return ;
      }
      const pos = this.getItemPosition(index);
      overlay.setVisible(true);
      overlay.setPosition(pos.x + this.overlayOffsets![index].x,
        pos.y + this.overlayOffsets![index].y);
    });
  }

  private placeTitles()
  {
    if (!this.titles)
      return ;
    this.titles.forEach((item, index) =>
    {
      if (index >= this.itemCount)
      {
        item.setVisible(false);
        return ;
      }
      const pos = this.getItemPosition(index);
      item.setVisible(true);
      item.setPosition(pos.x - item.width / 2,
        pos.y + this.sizeItem.h / 2 + MG_TITLE_GAP);
    });
  }

  private setItemCount(count: number)
  {
    this.itemCount = Math.min(Math.max(count, 0), this.backgrounds.length);
    this.placeImages();
  }

  private getItemPosition(index: number): {x: number, y: number}
  {
    const row = Math.floor(index / this.sizeGrid.x);
    const rowStart = row * this.sizeGrid.x;
    const itemsInRow = Math.min(this.sizeGrid.x, this.itemCount - rowStart);
    const column = index - rowStart;
    const rowCenter = (itemsInRow - 1) / 2;
    const gridCenter = (this.sizeGrid.y - 1) / 2;
    return {
      x: this.center.x + (column - rowCenter) * this.gaps.x,
      y: this.center.y + (row - gridCenter) * this.gaps.y,
    };
  }
}
