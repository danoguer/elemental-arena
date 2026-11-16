import { Scene } from 'phaser';
import { GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { PlayerClient } from '../player/PlayerClient';
import { PlayerSimulation } from '../gameplay/PlayerSimulation';
import { SpriteFactory } from '../render/SpriteFactory';
import { GameObject, GameObjectType } from '@/game_common/gameobjects/GameObject';
import { EntitySprite } from '../render/EntitySprite';
import { EPlayerActionTypes, Player } from '@/game_common/gameobjects/Player';
import { EventBus } from '@/game_common/main/EventBus';
import { DF_GAME_HEIGHT, DF_GAME_WIDTH, EScenes } from '@/game_common/main/main';
import { MatterData } from '@/game_common/utility/Constructors';
import Matter, { Body } from 'matter-js';
import { OfflineBot } from '../gameplay/OfflineBot';

interface OfflineSelection
{
  heroIndex: number;
  mapIndex: number;
}

interface OfflineParticipant
{
  player: Player;
  name: string;
  kills: number;
  deaths: number;
}

export class OfflinePreview extends Scene
{
  player:     PlayerClient;
  map:        Phaser.Tilemaps.Tilemap;
  sim:        PlayerSimulation;
  spriteFactory:    SpriteFactory;
  private overlay:    Phaser.GameObjects.Image;
  private config:     GameConstructData;
  private mapConfig:  GameMap;
  private heroIndex:  number;
  private bots: OfflineBot[] = [];
  private participants: OfflineParticipant[] = [];

  constructor()
  {
    super(EScenes.offline);
  }

  init(selection?: OfflineSelection)
  {
    this.config = this.registry.get("g_config");
    const requestedMapIndex = selection?.mapIndex;
    const mapIndex = typeof requestedMapIndex === "number"
      && Number.isInteger(requestedMapIndex)
      && requestedMapIndex >= 0
      && requestedMapIndex < this.config.maps.length
      ? requestedMapIndex
      : 0;
    const requestedHeroIndex = selection?.heroIndex;
    this.heroIndex = typeof requestedHeroIndex === "number"
      && Number.isInteger(requestedHeroIndex)
      && requestedHeroIndex >= 0
      && requestedHeroIndex < this.config.characters.length
      ? requestedHeroIndex
      : 0;
    this.mapConfig = this.config.maps[mapIndex];
    this.spriteFactory = new SpriteFactory(this, this.config, false);
  }

  create()
  {
    this.events.once("shutdown", this.callbackOnShutdown, this);
    const offlineMapConfig = {
      ...this.mapConfig,
      worldConfig: {...this.mapConfig.worldConfig, duration: 120}
    };
    this.sim = new PlayerSimulation(offlineMapConfig, this.config, this.events);
    this.constructTilemap(this.mapConfig);
    this.events.once("worldConstructed", () =>
    {
      const player = this.sim.offlineAddPlayer(this.config.characters[this.heroIndex].label) as Player;
      const usedHeroIndices = new Set([this.heroIndex]);
      const botPlayers = Array.from({length: this.getOfflineBotCount()}, () =>
      {
        const botHeroIndex = this.chooseBotHero(usedHeroIndices);
        usedHeroIndices.add(botHeroIndex);
        return this.sim.offlineAddPlayer(this.config.characters[botHeroIndex].label) as Player;
      });
      this.participants = [player, ...botPlayers].map((participant, index) => ({
        player: participant,
        name: index === 0 ? "Player 1" : `IA ${index + 1}`,
        kills: 0,
        deaths: 0
      }));
      this.sim.spawnPlayer(player.id, true);
      botPlayers.forEach((bot) => this.sim.spawnPlayer(bot.id, true));
      this.sim.start();
      this.bots = botPlayers.map((bot) =>
      {
        const target = this.getBotTarget(bot, player, botPlayers);
        return new OfflineBot(this.sim, bot, target);
      });
      this.reconcileSprites();
      this.debugTiles();
      this.constructPlayerClient(player.id);
      this.addAudioEventListeners();
      this.addListeners();
      this.scene.launch(EScenes.UI, [this.player.player, this.sim, this]).bringToTop(EScenes.UI);
    })
    EventBus.emit('current-scene-ready', this);
  }


  update(time: number, delta: number): void
  {
    if (this.sim.isActive())
    {
      this.bots.forEach((bot) => bot.update());
      if (this.sim.update())
      {
        const input = this.sim.getInput();
        if (input)
          this.sim.addEvent(this.sim.getTick(), {type:"input", input: input});
      }
      this.reconcileSprites();
    }
  }

  reconcileSprites()
  {
    const gameObjects = this.sim.getObjectMap();
    gameObjects.forEach((obj:GameObject) =>
    {
      let sprite: EntitySprite | undefined = obj.sprite;
      if (!sprite)
        sprite = this.spriteFactory.insert(obj);
      sprite.update();
      if (obj.type === GameObjectType.player)
        sprite.setVisible((obj as Player).state.action !== EPlayerActionTypes.dead);
    })
    const objectMap = this.sim.getObjectMap();
    this.spriteFactory.getSpriteMap().forEach((entity: EntitySprite, key: number) =>
    {
      const current = objectMap.get(key);
      if (!current || current.sprite !== entity)
        this.spriteFactory.remove(key);
    });
  }

  private constructTilemap(mapConfig: GameMap)
  {
    const pos = mapConfig.worldConfig.offset as Matter.Vector;
    const overlayScale = mapConfig.worldConfig.scale;
    let walls = [];
    const back = this.add.tileSprite(0, 0, DF_GAME_WIDTH, DF_GAME_HEIGHT, mapConfig.background.label).setOrigin(0, 0);
    if (mapConfig.backLayers)
    {
      for (const layer of mapConfig.backLayers)
        walls.push(this.add.image(0, 0, layer.label).setOrigin(0, 0));
    }
    this.overlay = this.add.image(pos.x * overlayScale, pos.y * overlayScale, this.mapConfig.mapImage.label);
    this.overlay.setScale(overlayScale).setOrigin(0, 0);
    this.overlay.setSize(this.overlay.width * overlayScale, this.overlay.height * overlayScale);
    if (walls)
      walls.forEach((layer) => this.addLayer(layer, pos, 1));
    this.addLayer(back, pos, 0.8);
    const decorObjects = this.mapConfig.worldConfig.decor;
    decorObjects.forEach((item: any) =>
      this.placeDecorItem(item, mapConfig.worldConfig.scale));
  }

  private addLayer(image: Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite,
    pos: Matter.Vector, scrollFactor: number)
  {
    const scale = this.overlay.width / image.width;
    image.setScale(scale);
    image.setSize(this.overlay.width, this.overlay.height);
    image.setPosition(pos.x, pos.y);
    image.setScrollFactor(scrollFactor);
  }

  private addListeners()
  {
    this.events.on("move", (dir: number) => this.sim.addInput({id: this.player.localId, x: dir}));
    this.events.on("jump", () => this.sim.addInput({id: this.player.localId, jump: true}));
    this.events.on("action", (type: EPlayerActionTypes) => this.sim.addInput({id: this.player.localId, action: type}));
    this.sim.eventsGame.on("despawn", (id: number) => this.spriteFactory.getSprite(id)?.setVisible(false));
    this.sim.eventsGame.on("spawn", (id: number) => this.spriteFactory.getSprite(id)?.setVisible(true));
    this.sim.eventsGame.on("frag", this.recordFrag, this);
    this.events.on("endGame", this.emitOfflineScores, this);
  }

  private addAudioEventListeners()
  {
    this.events.on("soundOnDestroy", (id: number) =>
    {
      const entity = this.spriteFactory.getSprite(id);
      if (entity === undefined)
        return ;
      entity.playSound(["hit", this.sim.getTick()]);
    })
  }

  private callbackOnShutdown()
  {
    this.sim?.destroy();
    this.player?.destroy();
    this.player = undefined as any;
    this.spriteFactory?.clear();
    this.sim = undefined as any;
    this.bots = [];
    this.participants = [];
    this.overlay = undefined as any;
    this.events.off("move");
    this.events.off("jump");
    this.events.off("action");
    this.events.off("soundOnDestroy");
    this.events.off("endGame", this.emitOfflineScores, this);
    this.sim?.eventsGame.off("frag", this.recordFrag, this);
    this.children.removeAll();
  }

  private constructPlayerClient(id: number)
  {
    const playerSprite = this.spriteFactory.getSprite(id);
    this.player = new PlayerClient(playerSprite!, this.overlay.getBounds());
    this.player.localId = id;
    this.player.player = this.sim.getObjectMap().get(id) as Player;
  }

  private chooseBotHero(usedHeroIndices: Set<number>)
  {
    const availableHeroes = this.config.characters
      .map((_character, index) => index)
      .filter((index) => !usedHeroIndices.has(index));
    if (availableHeroes.length === 0)
      throw new Error("Offline mode requires a unique character for every participant");
    return availableHeroes[Math.floor(Math.random() * availableHeroes.length)];
  }

  private getOfflineBotCount()
  {
    const configuredPlayers = this.mapConfig.worldConfig.numPlayers;
    return Math.max(1, Math.min(3, configuredPlayers - 1));
  }

  private getBotTarget(bot: Player, player: Player, bots: Player[])
  {
    if (this.mapConfig.worldConfig.mode !== "teams")
      return player;
    return bots.find((candidate) => candidate.team !== bot.team) ?? player;
  }

  private recordFrag(victimId: number, killerId: number)
  {
    const victim = this.participants.find((participant) => participant.player.id === victimId);
    const killer = this.participants.find((participant) => participant.player.id === killerId);
    if (victim)
      victim.deaths++;
    if (killer)
      killer.kills++;
  }

  private emitOfflineScores()
  {
    const scores = this.participants.map((participant) =>
      [participant.name, participant.kills, participant.deaths] as [string, number, number]);
    if (this.mapConfig.worldConfig.mode !== "teams")
    {
      this.events.emit("scores", scores, 0);
      return;
    }

    for (let team = 0; team < 2; team++)
    {
      const members = this.participants.filter((participant) => participant.player.team === team);
      const kills = members.reduce((total, participant) => total + participant.kills, 0);
      const deaths = members.reduce((total, participant) => total + participant.deaths, 0);
      this.events.emit("scores", [
        ["team", kills, deaths] as [string, number, number],
        ...members.map((participant) =>
          [participant.name, participant.kills, participant.deaths] as [string, number, number])
      ], team);
    }
  }

  private placeDecorItem(item: any, scale: number)
  {
    if (item.type === "anim")
    {
      const sprite = this.add.sprite(item.x, item.y, "");
      this.anims.play(item.label, sprite);
      sprite.setScale(scale);
    }
    if (item.type === "image")
      this.add.image(item.x, item.y, item.label).setScale(scale);
  }

  private debugTiles()
  {
    (this.sim.debugMatter() as MatterData).idObjectMap.forEach((tile: GameObject) =>
    {
      if (!tile.body)
        return ;
      const body = tile.body as Body;
      const size = {x: body.bounds.max.x - body.bounds.min.x, y: body.bounds.max.y - body.bounds.min.y};
      const pos = {x: body.position.x , y: body.position.y};
      // this.add.rectangle(pos.x, pos.y, size.x, size.y, 0xff0000, 0.3);
    })
  }
}
