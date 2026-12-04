import Phaser from 'phaser'
import { BaseScene } from './BaseScene'
import { gameButton } from '../objects/GameButton'
import { playSfx, speakBilingual } from '../systems/AudioManager'
import { useFarmStore } from '../../store/gameStore'

type Word = { en: string; vi: string; path: string }
type Theme = { id: string; title: string; banner: string; words: Word[] }
type Card = { id: number; word: Word; tile: Phaser.GameObjects.Container; back: Phaser.GameObjects.Image; face: Phaser.GameObjects.Image; open: boolean; matched: boolean }
const root = '/assets/drive/flashcard-2026/'
const w = (en:string,vi:string,path:string):Word => ({en,vi,path:root+path})
const themes:Theme[] = [
  {id:'animals',title:'ANIMALS · ĐỘNG VẬT',banner:'Bảng tên chủ đề/Động vật.PNG',words:[w('Cat','Con mèo','Animals - Động vậy/Con mèo.PNG'),w('Dog','Con chó','Animals - Động vậy/Con chó.PNG'),w('Pig','Con heo','Animals - Động vậy/Con heo.PNG'),w('Cow','Con bò','Animals - Động vậy/Con bò.PNG'),w('Duck','Con vịt','Animals - Động vậy/Con vịt.PNG'),w('Chicken','Con gà','Animals - Động vậy/Con gà.PNG'),w('Rabbit','Con thỏ','Animals - Động vậy/Con thỏ.PNG'),w('Sheep','Con cừu','Animals - Động vậy/Con cừu.PNG'),w('Horse','Con ngựa','Animals - Động vậy/Con ngựa.PNG'),w('Elephant','Con voi','Animals - Động vậy/Con voi.PNG')]},
  {id:'numbers',title:'NUMBERS · SỐ ĐẾM',banner:'Bảng tên chủ đề/Số đếm.PNG',words:[w('One','Một','Numbers - Số đếm/1.PNG'),w('Two','Hai','Numbers - Số đếm/2.PNG'),w('Three','Ba','Numbers - Số đếm/3.PNG'),w('Four','Bốn','Numbers - Số đếm/4.PNG'),w('Five','Năm','Numbers - Số đếm/5.PNG'),w('Six','Sáu','Numbers - Số đếm/6.PNG'),w('Seven','Bảy','Numbers - Số đếm/7.PNG'),w('Eight','Tám','Numbers - Số đếm/8.PNG'),w('Nine','Chín','Numbers - Số đếm/9.PNG'),w('Ten','Mười','Numbers - Số đếm/10.PNG')]},
  {id:'fruits',title:'FRUITS · TRÁI CÂY',banner:'Bảng tên chủ đề/Trái cây.PNG',words:[w('Apple','Quả táo','Fruits - trái cây/Trái táo.PNG'),w('Banana','Quả chuối','Fruits - trái cây/Trái chuối.PNG'),w('Orange','Quả cam','Fruits - trái cây/Trái cam.PNG'),w('Mango','Quả xoài','Fruits - trái cây/Trái xoài.PNG'),w('Grapes','Quả nho','Fruits - trái cây/Trái nho.PNG'),w('Watermelon','Dưa hấu','Fruits - trái cây/Dưa hấu.PNG'),w('Pear','Quả lê','Fruits - trái cây/Trái lê.PNG'),w('Strawberry','Dâu tây','Fruits - trái cây/Trái dâu.PNG'),w('Pineapple','Quả dứa','Fruits - trái cây/Trái thơm.PNG'),w('Papaya','Đu đủ','Fruits - trái cây/Đu đủ.PNG')]},
  {id:'weather',title:'WEATHER · THỜI TIẾT',banner:'Bảng tên chủ đề/Thời tiết.PNG',words:[w('Sunny','Trời nắng','Thời tiết/Nắng.PNG'),w('Rainy','Trời mưa','Thời tiết/Mưa.PNG'),w('Cloudy','Trời nhiều mây','Thời tiết/Nhiều mây.PNG'),w('Windy','Trời có gió','Thời tiết/Gió.PNG'),w('Hot','Nóng','Thời tiết/Nóng.PNG'),w('Cold','Lạnh','Thời tiết/Lạnh.PNG'),w('Rainbow','Cầu vồng','Thời tiết/Cầu vòng.PNG'),w('Snowy','Trời có tuyết','Thời tiết/Trời tuyết.PNG'),w('Stormy','Trời giông bão','Thời tiết/Giông bão.PNG'),w('Foggy','Có sương mù','Thời tiết/Sương mù.PNG')]},
  {id:'drinks',title:'DRINKS · ĐỒ UỐNG',banner:'Bảng tên chủ đề/Đồ uống.PNG',words:[w('Milk','Sữa','Drinks - nước uống/Sữa.PNG'),w('Water','Nước lọc','Drinks - nước uống/Nước.PNG'),w('Juice','Nước ép','Drinks - nước uống/Nước ép.PNG'),w('Orange juice','Nước cam','Drinks - nước uống/Nước cam.PNG'),w('Lemonade','Nước chanh','Drinks - nước uống/Nước chanh.PNG'),w('Apple juice','Nước ép táo','Drinks - nước uống/Nước táo.PNG'),w('Coconut water','Nước dừa','Drinks - nước uống/Nước dừa.PNG'),w('Smoothie','Sinh tố','Drinks - nước uống/Sinh tố.PNG'),w('Yogurt drink','Sữa chua uống','Drinks - nước uống/Sữa chua.PNG'),w('Hot chocolate','Sô-cô-la nóng','Drinks - nước uống/Socola nóng.PNG')]},
  {id:'vegetables',title:'VEGETABLES · RAU CỦ',banner:'Bảng tên chủ đề/Rau củ.PNG',words:[w('Carrot','Cà rốt','Vegetables - rau củ/Cà rốt.PNG'),w('Tomato','Cà chua','Vegetables - rau củ/Cà chua.PNG'),w('Corn','Bắp / ngô','Vegetables - rau củ/Bắp.PNG'),w('Potato','Khoai tây','Vegetables - rau củ/Khoai tây.PNG'),w('Cucumber','Dưa leo','Vegetables - rau củ/Dưa leo.PNG'),w('Cabbage','Bắp cải','Vegetables - rau củ/Bắp cải.PNG'),w('Broccoli','Bông cải xanh','Vegetables - rau củ/Súp lơ.PNG'),w('Lettuce','Xà lách','Vegetables - rau củ/Xà lách.PNG'),w('Eggplant','Cà tím','Vegetables - rau củ/Cà tím.PNG'),w('Pumpkin','Bí đỏ','Vegetables - rau củ/Bí đỏ.PNG')]},
]

/** Exact 2026 flashcard script: 6 topics × 9 cumulative levels. */
export class MemoryHomeScene extends BaseScene {
  private theme?:Theme; private level=1; private cards:Card[]=[]; private selected:Card[]=[]; private locked=false
  constructor(){super('MemoryHome')}
  preload(){
    // The home screen shows one cover card per topic. Loading all 60 lesson
    // cards before showing it made the map appear unresponsive on first visit.
    // Load only the visible covers here; the chosen topic streams its remaining
    // cards while its level screen is being opened.
    const files:Array<[string,string]>=[['memory-bg','/assets/drive/backgrounds/memory-home.png'],['memory-back','/assets/drive/memory/flashcard-back-transparent.png']]
    themes.forEach(t=>{files.push([`banner-${t.id}`,root+t.banner],[`${t.id}-0`,t.words[0].path])})
    files.forEach(([key,path])=>{if(!this.textures.exists(key))this.load.image(key,path)})
  }
  create(){this.showThemes()}
  private clear(){this.time.removeAllEvents();this.tweens.killAll();this.cards=[];this.selected=[];this.locked=false;this.children.removeAll(true)}
  private bg(){
    const background=this.add.image(768,512,'memory-bg').setDisplaySize(1568,1046)
    background.postFX?.addBlur(1,2,2,1.15,0xffffff,3)
    this.add.rectangle(768,512,1536,1024,0x173f49,.34)
  }
  private header(title:string,sub:string){this.title(title,sub);this.backButton('FarmMap');this.soundToggle()}
  private roundedPanel(width:number,height:number,fill:number,stroke:number,alpha=1,radius=28){
    const panel=this.add.graphics()
    panel.fillStyle(0x173d35,.28).fillRoundedRect(-width/2+9,-height/2+12,width,height,radius)
    panel.fillStyle(fill,alpha).fillRoundedRect(-width/2,-height/2,width,height,radius)
    panel.lineStyle(5,stroke,1).strokeRoundedRect(-width/2,-height/2,width,height,radius)
    return panel
  }
  private showThemes(){
    this.clear();this.bg();this.header('NGÔI NHÀ · LẬT THẺ FLASHCARD','Chọn 1 trong 6 chủ đề · 09 level mỗi chủ đề')
    this.add.text(768,163,'Chọn một chủ đề bé yêu thích',{fontFamily:'Nunito',fontSize:'25px',fontStyle:'bold',color:'#fff7cf',stroke:'#315d71',strokeThickness:6}).setOrigin(.5)
    themes.forEach((t,i)=>{
      const x=445+(i%3)*323,y=375+Math.floor(i/3)*310
      const plate=this.roundedPanel(286,260,0xfff7df,0xe6a744,.98,26)
      const ribbon=this.add.graphics().fillStyle(0x75bd52,1).fillRoundedRect(-126,-116,252,62,20)
      const banner=this.add.image(0,-86,`banner-${t.id}`).setDisplaySize(230,77)
      const halo=this.add.circle(0,27,78,0xe9f6d7,1).setStrokeStyle(4,0x9bc96b)
      const art=this.add.image(0,27,`${t.id}-0`).setDisplaySize(145,145)
      const label=this.add.text(0,111,t.title,{fontFamily:'Nunito',fontSize:'18px',fontStyle:'bold',align:'center',color:'#4e351d',wordWrap:{width:250}}).setOrigin(.5)
      const button=this.add.container(x,y,[plate,ribbon,banner,halo,art,label]).setSize(286,260).setInteractive({useHandCursor:true})
      button.on('pointerover',()=>this.tweens.add({targets:button,y:y-9,scale:1.035,duration:150,ease:'Back.Out'}))
      button.on('pointerout',()=>this.tweens.add({targets:button,y,scale:1,duration:150,ease:'Sine.Out'}))
      button.on('pointerdown',()=>this.selectTheme(t))
    })
  }
  private selectTheme(theme: Theme){
    this.theme=theme; this.level=1; playSfx('select')
    const pending=theme.words.map((word,index):[string,string]=>[`${theme.id}-${index}`,word.path]).filter(([key])=>!this.textures.exists(key))
    if(!pending.length){this.showLevels();return}
    this.clear(); this.bg(); this.add.text(768,512,'Đang chuẩn bị thẻ học…\nPreparing your cards…',{fontFamily:'Nunito',fontSize:'32px',fontStyle:'bold',align:'center',color:'#fff9d4',stroke:'#315d71',strokeThickness:7}).setOrigin(.5)
    pending.forEach(([key,path])=>this.load.image(key,path))
    this.load.once(Phaser.Loader.Events.COMPLETE,()=>this.showLevels())
    this.load.start()
  }
  private showLevels(){
    if(!this.theme)return
    this.clear();this.bg();this.header(this.theme.title,'Chọn một level để bắt đầu')
    const completed=(level:number)=>useFarmStore.getState().completedActivities.includes(`memory:${this.theme!.id}:${level}`)
    const completedCount=Array.from({length:9},(_,index)=>index+1).filter(completed).length
    const journey=this.add.container(768,535,[this.roundedPanel(1010,650,0xfff4d6,0xe6a744,.96,38)])
    journey.add(this.add.graphics().fillStyle(0x77bd54,1).fillRoundedRect(-430,-292,860,92,28))
    journey.add(this.add.image(-354,-246,`banner-${this.theme.id}`).setDisplaySize(190,64))
    journey.add(this.add.text(85,-270,'HÀNH TRÌNH 9 LEVEL',{fontFamily:'Nunito',fontSize:'27px',fontStyle:'bold',color:'#fff',stroke:'#397446',strokeThickness:5}).setOrigin(.5))
    journey.add(this.add.text(85,-237,`${completedCount}/9 ĐÃ HOÀN THÀNH`,{fontFamily:'Nunito',fontSize:'17px',fontStyle:'bold',color:'#f8ffe8'}).setOrigin(.5))
    journey.add(this.add.rectangle(85,-211,430,12,0xd9e7c9,1).setStrokeStyle(2,0x4e8f48))
    if(completedCount)journey.add(this.add.rectangle(-130,-211,430*completedCount/9,12,0xffd15a,1).setOrigin(0,.5))
    for(let i=1;i<=9;i++){
      const done=completed(i),unlocked=i===1||completed(i-1),x=490+((i-1)%3)*278,y=390+Math.floor((i-1)/3)*154
      const fill=done?0xe4f6d5:unlocked?0xffe49a:0xe5e8e2,stroke=done?0x62aa4d:unlocked?0xe79a2d:0xa9b2aa
      const card=this.roundedPanel(238,126,fill,stroke,1,22)
      const number=this.add.circle(-82,-8,32,done?0x67b654:unlocked?0xf4ad3e:0xaeb7af).setStrokeStyle(3,0xffffff,.9)
      const numberText=this.add.text(-82,-8,String(i),{fontFamily:'Nunito',fontSize:'30px',fontStyle:'bold',color:'#fff',stroke:'#315d47',strokeThickness:3}).setOrigin(.5)
      const title=this.add.text(-34,-29,`LEVEL ${i}`,{fontFamily:'Nunito',fontSize:'22px',fontStyle:'bold',color:unlocked?'#5e3416':'#68756d'}).setOrigin(0,.5)
      const pairs=this.add.text(-34,4,`${i+1} CẶP THẺ`,{fontFamily:'Nunito',fontSize:'16px',fontStyle:'bold',color:unlocked?'#397a3d':'#7f8b84'}).setOrigin(0,.5)
      const status=this.add.text(0,42,done?'✓ ĐÃ XONG':unlocked?'▶ SẴN SÀNG':'● CHƯA MỞ',{fontFamily:'Nunito',fontSize:'14px',fontStyle:'bold',color:done?'#397a3d':unlocked?'#a45a13':'#7f8b84'}).setOrigin(.5)
      const button=this.add.container(x,y,[card,number,numberText,title,pairs,status]).setSize(238,132)
      if(unlocked){button.setInteractive({useHandCursor:true});button.on('pointerover',()=>this.tweens.add({targets:button,y:y-5,scale:1.035,duration:120}));button.on('pointerout',()=>this.tweens.add({targets:button,y,scale:1,duration:120}));button.on('pointerdown',()=>{playSfx('tap');this.level=i;this.preview()})}
      else button.setAlpha(.82)
    }
    gameButton(this,768,930,'← CHỌN CHỦ ĐỀ',0xffbd55,()=>this.showThemes(),290)
  }
  private preview(){if(!this.theme)return;this.clear();this.bg();const words=this.theme.words.slice(0,this.level+1);this.header(`${this.theme.title} · LEVEL ${this.level}`,`Quan sát ${words.length} từ trước khi chơi`);const cols=words.length>6?5:Math.min(4,words.length),size=words.length>6?104:128;words.forEach((word,i)=>{const x=768-(cols-1)*135+(i%cols)*270,y=300+Math.floor(i/cols)*220,art=this.add.image(x,y,`${this.theme!.id}-${i}`).setDisplaySize(size,size).setInteractive({useHandCursor:true}),text=this.add.text(x,y+88,`${word.en}\n${word.vi}`,{fontFamily:'Nunito',fontSize:'18px',fontStyle:'bold',align:'center',color:'#fff9d4',stroke:'#315d71',strokeThickness:5}).setOrigin(.5).setInteractive({useHandCursor:true});[art,text].forEach(o=>o.on('pointerdown',()=>speakBilingual(word.en,word.vi)))});gameButton(this,768,900,'BẮT ĐẦU · START',0x62c978,()=>this.round(),330)}
  private round(){if(!this.theme)return;this.clear();this.bg();const words=this.theme.words.slice(0,this.level+1),deck=Phaser.Utils.Array.Shuffle(words.flatMap((word,id)=>[{word,id},{word,id}]));this.header(`${this.theme.title} · LEVEL ${this.level}`,`${deck.length} thẻ · ${words.length} cặp cần tìm`);this.add.text(768,155,'Chạm hai thẻ để tìm cặp giống nhau!',{fontFamily:'Nunito',fontSize:'24px',fontStyle:'bold',color:'#fff9d4',stroke:'#315d71',strokeThickness:6}).setOrigin(.5);const cols=deck.length<=6?3:deck.length<=12?4:5,size=deck.length<=6?205:deck.length<=12?158:130;deck.forEach((entry,i)=>this.makeCard(entry.word,entry.id,768-(cols-1)*(size+22)/2+(i%cols)*(size+22),360+Math.floor(i/cols)*(size+35),size))}
  private makeCard(word:Word,id:number,x:number,y:number,size:number){const back=this.add.image(0,0,'memory-back').setDisplaySize(size,size),face=this.add.image(0,0,`${this.theme!.id}-${id}`).setDisplaySize(size*.9,size*.9).setVisible(false),tile=this.add.container(x,y,[back,face]).setSize(size,size).setInteractive({useHandCursor:true}),card:Card={id,word,tile,back,face,open:false,matched:false};tile.on('pointerdown',()=>this.open(card));tile.on('pointerover',()=>{if(!card.open&&!card.matched)tile.setScale(1.04)});tile.on('pointerout',()=>{if(!card.matched)tile.setScale(1)});this.cards.push(card)}
  private open(card:Card){if(this.locked||card.open||card.matched)return;card.open=true;playSfx('select');this.tweens.add({targets:card.tile,scaleX:0,duration:100,onComplete:()=>{card.back.setVisible(false);card.face.setVisible(true);this.tweens.add({targets:card.tile,scaleX:1,duration:100})}});this.selected.push(card);if(this.selected.length===2)this.check()}
  private check(){this.locked=true;const[a,b]=this.selected;if(a.id===b.id){a.matched=b.matched=true;playSfx('success');speakBilingual(a.word.en,a.word.vi);this.tweens.add({targets:[a.tile,b.tile],scale:1.12,duration:140,yoyo:true,onComplete:()=>{this.selected=[];this.locked=false;if(this.cards.every(c=>c.matched))this.complete()}});return}playSfx('error');speakBilingual('Oh no, try again!','Ôi không, bé thử lại nhé!');this.time.delayedCall(850,()=>{[a,b].forEach(c=>this.tweens.add({targets:c.tile,scaleX:0,duration:100,onComplete:()=>{c.open=false;c.back.setVisible(true);c.face.setVisible(false);this.tweens.add({targets:c.tile,scaleX:1,duration:100})}}));this.selected=[];this.locked=false})}
  private complete(){if(!this.theme)return;const store=useFarmStore.getState();store.reward(`memory:${this.theme.id}:${this.level}`,1);store.complete(`memory:${this.theme.id}:${this.level}`);this.locked=true;this.add.rectangle(768,512,1536,1024,0x173d4e,.52).setDepth(20);this.add.text(768,420,'WONDERFUL!\nBé đã tìm đủ các cặp thẻ!',{fontFamily:'Nunito',fontSize:'43px',fontStyle:'bold',align:'center',color:'#fff8c7',stroke:'#704019',strokeThickness:8}).setOrigin(.5).setDepth(21);this.add.text(768,545,`${this.level+1} cặp thẻ · ★ +1`,{fontFamily:'Nunito',fontSize:'28px',fontStyle:'bold',color:'#fff'}).setOrigin(.5).setDepth(21);this.add.text(768,610,this.level<9?'Đang mở level tiếp theo…':'Đã hoàn thành chủ đề · Trở về chọn chủ đề…',{fontFamily:'Nunito',fontSize:'21px',fontStyle:'bold',color:'#fff8c7'}).setOrigin(.5).setDepth(21);this.time.delayedCall(1600,()=>{if(this.level<9){this.level+=1;this.preview()}else this.showThemes()})}
}
