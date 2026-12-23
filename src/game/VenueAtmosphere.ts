import Phaser from 'phaser';

/**
 * Builds and owns the procedural lighting props for a venue.
 * All transient objects and their looping tweens are disposed together
 * when the player leaves the stage.
 */
export class VenueAtmosphere {
  private readonly objects:Phaser.GameObjects.GameObject[]=[];

  constructor(private readonly scene:Phaser.Scene) {}

  build(stage:number,worldWidth:number):void {
    const palette=[0xff269c,0x19ead8,0xffc229,0xff7849];
    const accent=palette[stage]??palette[0];
    for(let i=0,x=300;x<worldWidth-250;x+=720,i++){
      const signGlow=this.scene.add.rectangle(x+5,190,240,92,0x09050d,.42)
        .setStrokeStyle(2,accent,.38).setDepth(-11);
      this.objects.push(signGlow);

      const tube=this.scene.add.rectangle(x+320,365,8,370,accent,.12)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(-12);
      this.objects.push(tube);
      this.scene.tweens.add({
        targets:tube,alpha:{from:.04,to:.22},duration:900+(i%3)*180,
        yoyo:true,repeat:-1,ease:'Sine.easeInOut'
      });

      const canopy=this.scene.add.rectangle(x+480,118,190,7,accent,.38)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(-13);
      const lamp=this.scene.add.circle(x+480,130,18,accent,.12)
        .setStrokeStyle(2,accent,.55).setBlendMode(Phaser.BlendModes.ADD).setDepth(-12);
      this.objects.push(canopy,lamp);
      this.scene.tweens.add({
        targets:lamp,alpha:{from:.04,to:.3},scale:1.25,
        duration:1100+(i%4)*140,yoyo:true,repeat:-1
      });

      const puddle=this.scene.add.ellipse(x+210,646,230,20,accent,.07)
        .setStrokeStyle(2,accent,.22).setBlendMode(Phaser.BlendModes.ADD).setDepth(1);
      this.objects.push(puddle);
    }
  }

  destroy():void {
    for(const object of this.objects){
      this.scene.tweens.killTweensOf(object);
      object.destroy();
    }
    this.objects.length=0;
  }
}
