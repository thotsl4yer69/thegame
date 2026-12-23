import Phaser from 'phaser';

/**
 * Owns short-lived combat presentation so hit feedback can evolve independently
 * from enemy state and damage rules.
 */
export class CombatFeedback {
  private nextHitStopAt=0;

  constructor(private readonly scene:Phaser.Scene) {}

  private prefersReducedMotion():boolean {
    return typeof window!=='undefined'
      && typeof window.matchMedia==='function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  impact(x:number,y:number,boss=false):void {
    const tint=boss?0xffd229:0xffffff;
    const radius=boss?24:15;
    const ring=this.scene.add.circle(x,y,radius,0xff269c,.24)
      .setStrokeStyle(boss?5:3,tint,.98)
      .setDepth(15);

    if(this.prefersReducedMotion()){
      this.scene.time.delayedCall(90,()=>ring.destroy());
      return;
    }

    this.scene.tweens.add({
      targets:ring,
      scaleX:boss?2.8:2.2,
      scaleY:boss?2.8:2.2,
      alpha:0,
      duration:boss?260:180,
      ease:'Cubic.easeOut',
      onComplete:()=>ring.destroy()
    });

    const slashCount=boss?5:3;
    for(let i=0;i<slashCount;i++){
      const slash=this.scene.add.rectangle(
        x+Phaser.Math.Between(-9,9),
        y+Phaser.Math.Between(-9,9),
        boss?Phaser.Math.Between(25,42):Phaser.Math.Between(15,28),
        boss?5:3,
        i%2===0?tint:0xff269c,
        .95
      ).setRotation(Phaser.Math.FloatBetween(-1.15,1.15)).setDepth(16);
      this.scene.tweens.add({
        targets:slash,
        x:slash.x+Phaser.Math.Between(-34,34),
        y:slash.y+Phaser.Math.Between(-30,30),
        scaleX:0,
        alpha:0,
        duration:Phaser.Math.Between(130,220),
        ease:'Quad.easeOut',
        onComplete:()=>slash.destroy()
      });
    }
  }

  attackWarning(x:number,y:number,duration:number,color:number,scale=1):void {
    const warning=this.scene.add.ellipse(x,y,150*scale,18*scale,color,.18)
      .setStrokeStyle(3,color,.95)
      .setDepth(2);

    if(this.prefersReducedMotion()){
      this.scene.time.delayedCall(Math.max(80,duration),()=>warning.destroy());
      return;
    }

    this.scene.tweens.add({
      targets:warning,
      scaleX:.55,
      alpha:.8,
      duration:Math.max(80,duration),
      yoyo:true,
      ease:'Sine.easeInOut',
      onComplete:()=>warning.destroy()
    });
  }

  /** Briefly slows the physics simulation on confirmed hits. */
  hitStop(durationMs:number):void {
    if(this.prefersReducedMotion())return;
    const now=this.scene.time.now;
    if(now<this.nextHitStopAt)return;
    this.nextHitStopAt=now+70;
    const world=this.scene.physics.world;
    const previousScale=world.timeScale;
    world.timeScale=.08;
    this.scene.time.delayedCall(durationMs,()=>{
      if(world.timeScale===.08)world.timeScale=previousScale;
    });
  }
}
