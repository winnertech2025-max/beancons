import { BaseScene } from './BaseScene'

/** Main menu composed from the supplied farm map, notice-board and button artwork. */
export class WelcomeScene extends BaseScene {
  constructor() { super('Welcome') }

  preload() {
    const assets: Array<[string, string]> = [
      ['drive-welcome-board-2026', '/assets/drive/welcome-2026/Welcome.PNG'],
      ['drive-welcome-start-2026', '/assets/drive/welcome-2026/Bảng bắt đầu khán phá.PNG'],
      ['drive-welcome-help-2026', '/assets/drive/welcome-2026/Cách chơi.PNG'],
      ['drive-welcome-continue-2026', '/assets/drive/welcome-2026/Đồng ý, đi thôi.PNG'],
    ]
    assets.forEach(([key, path]) => { if (!this.textures.exists(key)) this.load.image(key, path) })
  }

  create() {
    this.add.image(768, 512, 'drive-farm-overview').setDisplaySize(1536, 1024)

    // This supplied board already contains the approved bilingual welcome
    // composition.  Keeping it as one illustrated asset avoids duplicate text
    // and preserves the artwork's intended clear space.
    const board = this.add.image(430, 322, 'drive-welcome-board-2026').setDisplaySize(648, 432).setDepth(2).setAlpha(0)
    this.tweens.add({ targets: board, alpha: 1, displayWidth: 690, displayHeight: 460, duration: 420, ease: 'Back.Out' })

    // The supplied assets already contain their iconography, typography and
    // decorative edges. Use each one intact instead of rebuilding it from a
    // generic banner, icon and duplicate canvas text.
    this.menuButton(430, 622, 'drive-welcome-start-2026', 470, 150, () => this.scene.start('Avatar'), 90, true)
    this.menuButton(430, 767, 'drive-welcome-help-2026', 370, 110, () => this.showHelp(), 170)

    this.soundToggle(1385, 76).setScale(1.1)
  }

  private menuButton(x: number, y: number, texture: string, width: number, height: number, action: () => void, delay: number, primary = false) {
    const art = this.add.image(0, 0, texture).setDisplaySize(width, height)
    const button = this.add.container(x, y + 24, [art]).setSize(width, height).setInteractive({ useHandCursor: true }).setDepth(3).setAlpha(0)
    this.tweens.add({ targets: button, alpha: 1, y, duration: 360, delay, ease: 'Back.Out' })
    if (primary) this.tweens.add({ targets: button, scaleX: 1.018, scaleY: 1.018, duration: 900, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' })
    const hoverIn = () => this.tweens.add({ targets: button, scaleX: 1.035, scaleY: 1.035, duration: 130, ease: 'Back.Out' })
    const hoverOut = () => this.tweens.add({ targets: button, scaleX: 1, scaleY: 1, duration: 130, ease: 'Sine.Out' })
    let activating = false
    const activate = () => {
      if (activating) return
      activating = true
      this.tweens.add({ targets: button, scaleX: .96, scaleY: .96, duration: 80, yoyo: true, ease: 'Quad.Out', onComplete: action })
    }
    button.on('pointerover', hoverIn); button.on('pointerout', hoverOut); button.on('pointerdown', activate)
  }

  private showHelp() {
    const shade = this.add.rectangle(768, 512, 1536, 1024, 0x173d4e, .48).setInteractive().setDepth(20)
    const board = this.add.image(768, 512, 'drive-notice-board').setDisplaySize(780, 520).setDepth(21)
    const title = this.add.text(768, 337, 'CÁCH CHƠI', { fontFamily: 'Nunito', fontSize: '34px', fontStyle: 'bold', color: '#7d3f16', stroke: '#fff6dc', strokeThickness: 3 }).setOrigin(.5).setDepth(22)
    const copy = this.add.text(768, 497, '1. Chọn người bạn đồng hành\n2. Khám phá và chăm sóc nông trại\n3. Nghe, chọn đúng và nhận ngôi sao!', { fontFamily: 'Nunito', fontSize: '27px', color: '#405f72', align: 'center', lineSpacing: 17 }).setOrigin(.5).setDepth(22)
    const close = this.add.image(768, 690, 'drive-welcome-continue-2026').setDisplaySize(410, 137).setInteractive({ useHandCursor: true }).setDepth(22)
    const closeScaleX = close.scaleX, closeScaleY = close.scaleY
    close.on('pointerover', () => this.tweens.add({ targets: close, scaleX: closeScaleX * 1.04, scaleY: closeScaleY * 1.04, duration: 120 }))
    close.on('pointerout', () => this.tweens.add({ targets: close, scaleX: closeScaleX, scaleY: closeScaleY, duration: 120 }))
    close.on('pointerdown', () => [shade, board, title, copy, close].forEach((item) => item.destroy()))
  }
}
