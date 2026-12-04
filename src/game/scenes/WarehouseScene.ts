import Phaser from 'phaser'
import { BaseScene } from './BaseScene'
import { WORLD_WIDTH } from '../config/gameConfig'
import { playSfx, speakBilingual } from '../systems/AudioManager'
import { useFarmStore } from '../../store/gameStore'

type DeliveryItem = 'milk' | 'carrot' | 'egg' | 'worm'
type DeliveryOrder = { id: 'chicken' | 'cow' | 'sheep' | 'fish'; card: string; header: string; items: DeliveryItem[] }

// These requirements deliberately mirror the text baked into the latest
// supplied Drive order cards. The written script currently disagrees for Cow,
// Sheep and Fish; see SCRIPT-ISSUES.md rather than silently mixing a displayed
// order with unrelated draggable goods.
const DELIVERY_ORDERS: DeliveryOrder[] = [
  { id: 'chicken', card: 'wh-order-chicken', header: 'wh-header-chicken', items: ['milk'] },
  { id: 'cow', card: 'wh-order-cow', header: 'wh-header-cow', items: ['milk', 'milk', 'milk', 'carrot', 'carrot'] },
  { id: 'sheep', card: 'wh-order-sheep', header: 'wh-header-sheep', items: ['egg'] },
  { id: 'fish', card: 'wh-order-fish', header: 'wh-header-fish', items: ['worm', 'worm', 'worm'] },
]
const DELIVERY_ITEMS: Record<DeliveryItem, { texture: string; label: string }> = {
  milk: { texture: 'wh-delivery-milk', label: 'Milk · Sữa' },
  carrot: { texture: 'wh-delivery-carrot', label: 'Carrot · Cà rốt' },
  egg: { texture: 'wh-delivery-egg', label: 'Egg · Trứng' },
  worm: { texture: 'wh-delivery-worm', label: 'Worm · Sâu' },
}

/** Farm Delivery follows the authored order → explore goods → load truck flow. */
export class WarehouseScene extends BaseScene {
  private explored = new Set<string>()
  private selected = 0
  private loaded = 0
  private locked = false
  private transitioning = false
  private timerEvent?: Phaser.Time.TimerEvent
  // A visit is a sequence of deliveries. Do not show the final result after a
  // single card; the mailbox remains the child-visible progress tracker.
  private delivered = new Set<DeliveryOrder['id']>()
  private readonly p = '/assets/drive/warehouse/'
  constructor() { super('Warehouse') }
  preload() {
    const a = (key: string, folder: string, file: string) => { if (!this.textures.exists(key)) this.load.image(key, `${this.p}${folder}/${file}`) }
    a('wh-ready-bg', 'Are u ready', '67AAD3A5-1271-4CA6-AA54-DF8B9DE3E4BF.png')
    a('wh-ready-board', 'Are u ready', 'IMG_7232.PNG'); a('wh-truck', 'Are u ready', '740C705C-D7C1-489D-9785-C21EEF7F7AD2.png')
    a('wh-yes', 'Are u ready', 'IMG_7168.PNG'); a('wh-exit', 'Are u ready', '7C0E205C-22DB-4C4C-8549-86F6DC0F70A3.png')
    // `2.JPG` is the client's approved, fully composed Warehouse welcome:
    // large farmer, large bilingual speech and large CTA in one authored frame.
    if (!this.textures.exists('wh-welcome-composite')) this.load.image('wh-welcome-composite', `${this.p}2.JPG`)
    a('wh-orders-bg', 'đơn hàng giao (3)', 'Backround.png')
    a('wh-prepare-bg', 'Chuẩn bị hàng hoá', 'D702734A-7A68-408F-925F-5413DEC0F5CE.png'); a('wh-shelf', 'Chuẩn bị hàng hoá', 'IMG_7221.PNG'); a('wh-pumpkin', 'Chuẩn bị hàng hoá', 'IMG_7173.PNG')
    a('wh-delivery-bg', 'Giao hàng (5)', 'Backround.png'); a('wh-load-truck', 'Giao hàng (5)', 'Xe tải.PNG')
    a('wh-clock', 'Giao hàng (5)', 'Đồng hồ tính giờ.png')
    a('wh-header-chicken', 'Giao hàng (5)', 'Giao hàng cho gà.png'); a('wh-header-cow', 'Giao hàng (5)', 'Giao hàng cho bò.png'); a('wh-header-sheep', 'Giao hàng (5)', 'Giao hàng cho cừu.png'); a('wh-header-fish', 'Giao hàng (5)', 'Giao hàng cho cá.png')
    a('wh-delivery-milk', 'Giao hàng (5)', 'Sữa.png'); a('wh-delivery-carrot', 'Giao hàng (5)', 'Carot.png'); a('wh-delivery-egg', 'Giao hàng (5)', 'Trứng.PNG'); a('wh-delivery-worm', 'Giao hàng (5)', 'Sâu.png')
    // Separate keys let the visual inventory keep all six categories visible
    // while QA can still distinguish the draggable goods required by an order.
    a('wh-tray-milk', 'Giao hàng (5)', 'Sữa.png'); a('wh-tray-carrot', 'Giao hàng (5)', 'Carot.png'); a('wh-tray-egg', 'Giao hàng (5)', 'Trứng.PNG'); a('wh-tray-worm', 'Giao hàng (5)', 'Sâu.png'); a('wh-tray-corn', 'Giao hàng (5)', 'Bắp.png'); a('wh-tray-grass', 'Giao hàng (5)', 'Cỏ.PNG')
    a('wh-order-chicken', 'Giao hàng (5)', 'Order của gà.PNG'); a('wh-order-cow', 'Giao hàng (5)', 'Order của bò.PNG'); a('wh-order-sheep', 'Giao hàng (5)', 'Order của cừu.PNG'); a('wh-order-fish', 'Giao hàng (5)', 'Order của cá.PNG')
    a('wh-success-bg', 'Giao hàng thành công', '8BBFE057-455C-43B4-A2CA-7277391E179C.png'); a('wh-fish', 'Giao hàng thành công', '9420D4D8-18C6-4DDB-B219-9C0C627BA787.png'); a('wh-next', 'Giao hàng thành công', 'A6FA9FB6-1B96-4BE6-A02A-30784182C6EF.png')
  }
  create() { this.ready() }
  private clear() { this.timerEvent?.remove(false); this.timerEvent = undefined; this.tweens.killAll(); this.children.removeAll(true); this.locked = false }
  private bg(key: string, title: string, sub: string) { this.add.image(768, 512, key).setDisplaySize(1536, 1024); this.title(title, sub); this.backButton('FarmMap'); this.soundToggle() }
  private artButton(key: string, x: number, y: number, w: number, onClick: () => void) {
    const b = this.add.image(x, y, key).setDisplaySize(w, w * (this.textures.get(key).getSourceImage().height / this.textures.get(key).getSourceImage().width)).setInteractive({ useHandCursor: true })
    // `setDisplaySize` creates a small scale for high-resolution source PNGs.
    // Literal scale `1.06` reset that scale, which made the CTA enormous on hover.
    const baseScaleX = b.scaleX; const baseScaleY = b.scaleY
    b.on('pointerover', () => { this.tweens.killTweensOf(b); this.tweens.add({ targets: b, scaleX: baseScaleX * 1.04, scaleY: baseScaleY * 1.04, duration: 110 }) })
    b.on('pointerout', () => { this.tweens.killTweensOf(b); this.tweens.add({ targets: b, scaleX: baseScaleX, scaleY: baseScaleY, duration: 110 }) })
    b.on('pointerdown', () => { playSfx('tap'); onClick() })
    return b
  }
  /** A short, deliberate fade prevents the illustrated Warehouse pages from
   * popping abruptly while also locking out double taps during a change. */
  private changePage(render: () => void) {
    if (this.transitioning) return
    this.transitioning = true
    this.cameras.main.fadeOut(150, 92, 54, 27)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      render()
      this.cameras.main.fadeIn(180, 92, 54, 27)
      this.transitioning = false
    })
  }
  private ready() { this.clear(); this.bg('wh-ready-bg', 'NHÀ KHO · FARM DELIVERY', 'Giao thức ăn đến các bạn động vật')
    this.add.image(760, 232, 'wh-truck').setDisplaySize(430, 286); this.add.image(768, 493, 'wh-ready-board').setDisplaySize(500, 400)
    this.artButton('wh-yes', 768, 600, 300, () => { speakBilingual("Let's deliver food to farm animals!", 'Cùng giao hàng cho các bạn động vật nhé!'); this.changePage(() => this.welcome()) })
  }
  private welcome() { this.clear()
    this.add.image(768, 512, 'wh-welcome-composite').setDisplaySize(1536, 1024)
    this.backButton('FarmMap'); this.soundToggle()
    speakBilingual('Hello! Can you help me deliver food to the farm animals?', 'Xin chào! Bé có thể giúp bác giao thức ăn cho các con vật không?')
    // Keep the approved composite visually intact and place the real input hit
    // area exactly over its large baked-in Let's Go button.
    const go=this.add.rectangle(1055,760,690,235,0xffffff,.001).setInteractive({useHandCursor:true})
    go.on('pointerover',()=>this.tweens.add({targets:go,alpha:.09,duration:100}))
    go.on('pointerout',()=>this.tweens.add({targets:go,alpha:.001,duration:100}))
    go.on('pointerdown',()=>{playSfx('tap');this.changePage(()=>this.orders())})
  }
  private orders() { this.clear(); this.bg('wh-orders-bg', 'ĐƠN HÀNG GIAO HÀNG', 'Chạm một đơn để xem bạn nào cần thức ăn')
    const x = [255, 595, 935, 1275]; DELIVERY_ORDERS.forEach((order, i) => {
      const done = this.delivered.has(order.id)
      const card = this.add.image(x[i], 500, order.card).setDisplaySize(218, 327).setAlpha(done ? .48 : 1)
      if (done) { this.add.image(x[i], 645, 'drive-check').setDisplaySize(62, 62); return }
      card.setInteractive({ useHandCursor: true }); const baseScaleX = card.scaleX; const baseScaleY = card.scaleY
      card.on('pointerover', () => { this.tweens.killTweensOf(card); this.tweens.add({ targets: card, scaleX: baseScaleX * 1.04, scaleY: baseScaleY * 1.04, duration: 100 }) }); card.on('pointerout', () => { this.tweens.killTweensOf(card); this.tweens.add({ targets: card, scaleX: baseScaleX, scaleY: baseScaleY, duration: 100 }) }); card.on('pointerdown', () => { this.selected = i; playSfx('select'); this.changePage(() => this.prepare()) })
    })
    this.add.text(768, 826, `${this.delivered.size} / ${DELIVERY_ORDERS.length} đơn đã giao · Mỗi đơn có thời hạn 05:00`, { fontFamily: 'Nunito', fontSize: '25px', fontStyle: 'bold', color: '#fff9d4', stroke: '#704019', strokeThickness: 6 }).setOrigin(.5)
  }
  private prepare() { this.clear(); this.explored.clear(); this.bg('wh-prepare-bg', 'CHUẨN BỊ HÀNG HÓA', 'Chạm từng vật phẩm để nghe tiếng Anh trước, tiếng Việt sau')
    this.add.image(768, 355, 'wh-shelf').setDisplaySize(700, 467)
    const goods = [['Corn','Ngô'],['Grass','Cỏ'],['Carrot','Cà rốt'],['Water','Nước'],['Milk','Sữa'],['Egg','Trứng gà'],['Worm','Sâu'],['Pumpkin','Bí đỏ'],['Cabbage','Bắp cải']]
    // Measured from the supplied shelf-board itself (not the old generic grid).
    // These generous touch rectangles sit inside each illustrated cell.
    const coords = [[529,340],[686,340],[842,340],[990,340],[508,500],[646,500],[775,500],[904,500],[1038,500]]
    const progress = this.add.text(768, 790, `0 / ${goods.length} vật phẩm đã khám phá`, { fontFamily: 'Nunito', fontSize: '23px', fontStyle: 'bold', color: '#fff9d4', stroke: '#704019', strokeThickness: 6 }).setOrigin(.5)
    goods.forEach(([en, vi], i) => {
      const [x, y] = coords[i]
      const spot = this.add.zone(x, y, 130, 125).setInteractive({ useHandCursor: true })
      spot.on('pointerover', () => this.tweens.add({ targets: spot, scale: 1.04, duration: 90 }))
      spot.on('pointerout', () => this.tweens.add({ targets: spot, scale: 1, duration: 90 }))
      spot.on('pointerdown', () => {
        if (this.explored.has(en)) { playSfx('select'); speakBilingual(en, vi); return }
        this.explored.add(en); playSfx('success'); speakBilingual(en, vi)
        const selected = this.add.rectangle(x, y, 136, 131, 0xffeb74, .24).setStrokeStyle(5, 0xffffff, .95).setDepth(8)
        this.tweens.add({ targets: selected, alpha: .05, duration: 650, delay: 180, onComplete: () => selected.destroy() })
        this.tweens.add({ targets: spot, scale: .92, duration: 80, yoyo: true })
        progress.setText(`${this.explored.size} / ${goods.length} vật phẩm đã khám phá`)
        if (this.explored.size === goods.length) this.showLoadButton()
      })
    })
  }
  private showLoadButton() { const b = this.add.image(768, 875, 'wh-yes').setDisplaySize(360, 120).setInteractive({useHandCursor:true}); this.tweens.add({ targets: b, scaleX: b.scaleX * 1.05, scaleY: b.scaleY * 1.05, duration: 500, yoyo: true, repeat: -1 }); b.on('pointerdown', () => this.changePage(() => this.delivery())) }
  private delivery() { this.clear(); this.add.image(768,512,'wh-delivery-bg').setDisplaySize(1536,1024); this.backButton('FarmMap'); this.soundToggle(1415,178)
    const order = DELIVERY_ORDERS[this.selected]
    this.loaded = 0
    this.add.image(780,100,order.header).setDisplaySize(790,263)
    this.add.image(1355,92,'wh-clock').setDisplaySize(330,110)
    this.add.image(980,445,'wh-load-truck').setDisplaySize(760,422)
    this.add.image(235,455,order.card).setDisplaySize(270,405)
    // The supplied inventory-strip PNG contains a baked opaque black upper
    // half. Build the same friendly six-cell tray from the supplied item art
    // so the truck remains visible and the layout stays clean at every ratio.
    const tray = this.add.graphics().setDepth(2)
    tray.fillStyle(0xf39b21, .98).lineStyle(7, 0x9b4b13, 1).fillRoundedRect(27, 730, 1482, 270, 42).strokeRoundedRect(27, 730, 1482, 270, 42)
    tray.lineStyle(5, 0xffd56b, 1).strokeRoundedRect(40, 743, 1456, 244, 33)
    const trayGoods = [
      { kind: 'carrot' as DeliveryItem, en: 'CARROT', vi: 'Cà rốt', texture: 'wh-tray-carrot' },
      { kind: 'milk' as DeliveryItem, en: 'MILK', vi: 'Sữa', texture: 'wh-tray-milk' },
      { kind: 'egg' as DeliveryItem, en: 'EGG', vi: 'Trứng', texture: 'wh-tray-egg' },
      { kind: 'worm' as DeliveryItem, en: 'WORM', vi: 'Sâu', texture: 'wh-tray-worm' },
      { en: 'CORN', vi: 'Ngô', texture: 'wh-tray-corn' },
      { en: 'GRASS', vi: 'Cỏ', texture: 'wh-tray-grass' },
    ]
    const trayCenters = [175, 410, 650, 890, 1130, 1370]
    trayGoods.forEach((good, index) => {
      const x = trayCenters[index]
      tray.fillStyle(0xfff6ce, 1).lineStyle(4, 0xe9a53a, 1).fillRoundedRect(x - 108, 754, 216, 220, 28).strokeRoundedRect(x - 108, 754, 216, 220, 28)
      this.add.image(x, 806, good.texture).setDisplaySize(78, 78).setDepth(3)
      this.add.text(x, 862, good.en, { fontFamily: 'Nunito', fontSize: '24px', fontStyle: 'bold', color: '#6c2413' }).setOrigin(.5).setDepth(3)
      this.add.text(x, 891, good.vi, { fontFamily: 'Nunito', fontSize: '20px', fontStyle: 'bold', color: '#7b321c' }).setOrigin(.5).setDepth(3)
    })
    const timer = this.add.text(1405,92,'05:00',{fontFamily:'Nunito',fontSize:'35px',fontStyle:'bold',color:'#6c2413',stroke:'#fff8dd',strokeThickness:3}).setOrigin(.5)
    let left = 300; this.timerEvent = this.time.addEvent({ delay: 1000, repeat: 299, callback: () => { left--; timer.setText(`${String(Math.floor(left / 60)).padStart(2,'0')}:${String(left % 60).padStart(2,'0')}`); if (!left) this.failure() } })
    const itemHomes:Record<DeliveryItem,[number,number]>={carrot:[175,813],milk:[410,813],egg:[650,813],worm:[890,813]}
    const counts=new Map<DeliveryItem,number>()
    order.items.forEach(kind=>counts.set(kind,(counts.get(kind)??0)+1))
    ;(['carrot','milk','egg','worm'] as DeliveryItem[]).forEach(kind=>this.add.text(itemHomes[kind][0],940,`×${counts.get(kind)??0}`,{fontFamily:'Nunito',fontSize:'21px',fontStyle:'bold',color:'#fff',backgroundColor:'#e63225',padding:{x:10,y:3},stroke:'#9d2117',strokeThickness:3}).setOrigin(.5).setDepth(6))
    ;[1130,1370].forEach(x=>this.add.text(x,940,'×0',{fontFamily:'Nunito',fontSize:'21px',fontStyle:'bold',color:'#fff',backgroundColor:'#e63225',padding:{x:10,y:3},stroke:'#9d2117',strokeThickness:3}).setOrigin(.5).setDepth(6))
    // Centres measured from the five dashed cargo cells in the supplied truck
    // PNG after it is rendered at 700 × 388 at (945, 515).  The old linear
    // `760 + loaded * 93, 510` path put every item across one imaginary row,
    // leaving the real cells visibly off-centre and overlapping their borders.
    const cargoSlots: Array<[number, number]> = [[754, 385], [878, 385], [1002, 385], [816, 500], [940, 500]]
    const itemIndex=new Map<DeliveryItem,number>()
    order.items.forEach((kind) => {
      const { texture } = DELIVERY_ITEMS[kind]; const occurrence=itemIndex.get(kind)??0; itemIndex.set(kind,occurrence+1)
      const [baseX,homeY]=itemHomes[kind]; const homeX=baseX+(occurrence-(counts.get(kind)!-1)/2)*34
      const item = this.add.image(homeX,homeY,texture).setDisplaySize(66,66).setInteractive({ useHandCursor: true }).setDepth(7)
      item.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.locked || !item.input?.enabled) return
        playSfx('tap')
        const move = (p: Phaser.Input.Pointer) => item.setPosition(p.x, p.y)
        const finish = (p: Phaser.Input.Pointer) => {
          this.input.off('pointermove', move)
          if (p.x > 680 && p.x < 1190 && p.y > 290 && p.y < 580) {
            item.disableInteractive()
            const [slotX, slotY] = cargoSlots[this.loaded]
            this.tweens.add({ targets: item, x: slotX, y: slotY, duration: 180, ease: 'Back.Out' })
            this.loaded++; playSfx('drop')
            if (this.loaded === order.items.length) this.success()
          } else this.tweens.add({ targets: item, x: homeX, y: homeY, duration: 180 })
        }
        this.input.on('pointermove', move); this.input.once('pointerup', finish); move(pointer)
      })
    })
    this.add.text(980,675,`Kéo đủ ${order.items.length} món theo đơn vào đúng ô trên xe`,{fontFamily:'Nunito',fontSize:'22px',fontStyle:'bold',color:'#fff9d4',stroke:'#704019',strokeThickness:6}).setOrigin(.5)
  }
  private failure() { if (this.locked) return; this.locked = true; useFarmStore.getState().spend(1); playSfx('error'); speakBilingual('Time is up. Try again!', 'Hết giờ rồi. Bé bị trừ 1 ngôi sao, mình thử lại nhé!'); this.time.delayedCall(1300, () => this.changePage(() => this.orders())) }
  private success() { if (this.locked) return; this.locked = true; const order = DELIVERY_ORDERS[this.selected]; this.delivered.add(order.id); useFarmStore.getState().reward(`warehouse-delivery:${order.id}`, 1); playSfx('success'); speakBilingual('Delivery success!', 'Giao hàng thành công!'); this.time.delayedCall(1200, () => this.changePage(() => { this.clear(); this.bg('wh-success-bg', 'DELIVERY SUCCESS!', `Đơn ${this.delivered.size}/${DELIVERY_ORDERS.length} đã giao · Bé nhận 1 ngôi sao`); this.add.image(530, 580, 'wh-fish').setDisplaySize(300, 300); this.artButton('wh-next', 1000, 780, 320, () => this.changePage(() => this.delivered.size === DELIVERY_ORDERS.length ? this.complete() : this.orders())) })) }
  private complete() { useFarmStore.getState().complete('warehouse-delivery'); this.clear(); this.bg('wh-success-bg', 'ALL DELIVERIES COMPLETED!', 'Bé đã giao đủ tất cả đơn hàng!'); this.add.text(WORLD_WIDTH/2, 520, '⭐ ⭐ ⭐\nTuyệt vời, Bé giao hàng giỏi quá!', {fontFamily:'Nunito',fontSize:'42px',fontStyle:'bold',align:'center',color:'#fff9d4',stroke:'#704019',strokeThickness:8}).setOrigin(.5); this.artButton('wh-next', 768, 760, 360, () => this.scene.start('FarmMap')) }
}
