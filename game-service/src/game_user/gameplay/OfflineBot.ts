import { EPlayerActionTypes, Player } from "@/game_common/gameobjects/Player";
import { PlayerInput } from "@/game_common/network/Interfaces";
import { PlayerSimulation } from "./PlayerSimulation";

const BOT_ATTACK_COOLDOWN = 28;
const BOT_JUMP_COOLDOWN = 42;
const BOT_SPECIAL_RANGE = 280;
const BOT_ATTACK_RANGE = 95;
const BOT_VERTICAL_RANGE = 85;
const BOT_DIRECTION_DEADZONE = 18;
const BOT_DODGE_RANGE = 125;
const BOT_DODGE_COOLDOWN = 55;
const BOT_EDGE_LOOKAHEAD = 72;
const BOT_PLATFORM_TOLERANCE = 28;
const BOT_SAFE_JUMP_DISTANCE = 220;

export class OfflineBot
{
  private readonly simulation: PlayerSimulation;
  private readonly bot: Player;
  private readonly target: Player;
  private lastAttackTick = -BOT_ATTACK_COOLDOWN;
  private lastJumpTick = -BOT_JUMP_COOLDOWN;
  private lastSpecialTick = -BOT_ATTACK_COOLDOWN;
  private lastDodgeTick = -BOT_DODGE_COOLDOWN;

  constructor(simulation: PlayerSimulation, bot: Player, target: Player)
  {
    this.simulation = simulation;
    this.bot = bot;
    this.target = target;
  }

  update()
  {
    if (!this.simulation.isActive() || !this.bot?.state || !this.target?.state
      || !this.bot.body || !this.target.body
      || !this.bot.state.isReady || !this.target.state.isReady)
      return;

    const tick = this.simulation.getTick();
    const horizontalDistance = this.target.body.position.x - this.bot.body.position.x;
    const verticalDistance = this.target.body.position.y - this.bot.body.position.y;
    const distance = Math.abs(horizontalDistance);
    const direction = Math.sign(horizontalDistance);
    const unsafeAhead = direction !== 0 && this.isUnsafeAhead(direction);
    const shouldJump = this.shouldJump(tick, verticalDistance, unsafeAhead);
    const input: PlayerInput = {
      id: this.bot.id,
      x: unsafeAhead && !shouldJump && this.bot.state.isOnGround
        ? 0
        : Math.abs(horizontalDistance) <= BOT_DIRECTION_DEADZONE ? 0 : direction
    };

    if ((this.target.state.action === EPlayerActionTypes.melee
      || this.target.state.action === EPlayerActionTypes.special)
      && distance <= BOT_DODGE_RANGE
      && Math.abs(verticalDistance) <= BOT_VERTICAL_RANGE
      && tick - this.lastDodgeTick >= BOT_DODGE_COOLDOWN)
    {
      input.action = EPlayerActionTypes.dodge;
      this.lastDodgeTick = tick;
    }
    else if (this.bot.state.charges === 0 && distance <= BOT_SPECIAL_RANGE
      && tick - this.lastSpecialTick >= BOT_ATTACK_COOLDOWN)
    {
      input.action = EPlayerActionTypes.special;
      this.lastSpecialTick = tick;
    }
    else if (distance <= BOT_ATTACK_RANGE && Math.abs(verticalDistance) <= BOT_VERTICAL_RANGE
      && tick - this.lastAttackTick >= BOT_ATTACK_COOLDOWN)
    {
      input.action = EPlayerActionTypes.melee;
      this.lastAttackTick = tick;
    }
    else if (shouldJump)
    {
      input.jump = true;
      this.lastJumpTick = tick;
    }
    else if (distance <= BOT_ATTACK_RANGE && tick - this.lastAttackTick >= BOT_ATTACK_COOLDOWN)
    {
      input.action = EPlayerActionTypes.secondary;
      this.lastAttackTick = tick;
    }

    this.simulation.addBotInput(input);
  }

  private shouldJump(tick: number, verticalDistance: number, unsafeAhead: boolean)
  {
    if (tick - this.lastJumpTick < BOT_JUMP_COOLDOWN)
      return false;
    if (!this.bot.state.isOnGround)
      return false;
    return verticalDistance < -BOT_VERTICAL_RANGE / 2
      || (unsafeAhead && Math.abs(verticalDistance) < BOT_SAFE_JUMP_DISTANCE);
  }

  private isUnsafeAhead(direction: number)
  {
    const objects = this.simulation.mapConfig.worldConfig.objects ?? [];
    const feetY = this.bot.body.bounds.max.y;
    const probeX = this.bot.body.position.x + direction * BOT_EDGE_LOOKAHEAD;
    return !objects.some((object: any) =>
      object.type === "staticObstacle"
      && probeX >= object.x
      && probeX <= object.x + object.width
      && Math.abs(object.y - feetY) <= BOT_PLATFORM_TOLERANCE);
  }
}
