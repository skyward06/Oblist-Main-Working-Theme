/** Shopify CDN: Minification failed

Line 15:0 Transforming class syntax to the configured target environment ("es5") is not supported yet
Line 18:20 Transforming object literal extensions to the configured target environment ("es5") is not supported yet
Line 36:17 Transforming object literal extensions to the configured target environment ("es5") is not supported yet
Line 48:2 Transforming async functions to the configured target environment ("es5") is not supported yet
Line 57:6 Transforming const to the configured target environment ("es5") is not supported yet
Line 69:2 Transforming async functions to the configured target environment ("es5") is not supported yet
Line 80:11 Transforming object literal extensions to the configured target environment ("es5") is not supported yet
Line 84:6 Transforming const to the configured target environment ("es5") is not supported yet
Line 98:13 Transforming object literal extensions to the configured target environment ("es5") is not supported yet
Line 102:15 Transforming object literal extensions to the configured target environment ("es5") is not supported yet

**/
class WishlistHeart extends window.BAO.CustomElement({
  SuperClass: HTMLButtonElement,
}) {
  connectedCallback () {
    super.connectedCallback()

    this.locked = false

    // Parse customer wishlist data
    this.productId = parseInt(this.dataset?.productId)
    this.variantId = parseInt(this.dataset?.variantId)

    // Store info about the item
    this.listId = null
    this.itemId = null

    this.fetchIds()

    if (this.listId && this.itemId) this.markActive()
  }

  setupListeners () {
    super.setupListeners()

    this.onHeartClicked = this.onHeartClicked.bind(this)

    this.listeners.add(this, 'click', this.onHeartClicked)

    if (this.parentTrigger) {
      this.listeners.add(this.parentTrigger, 'click', this.onHeartClicked)
    }
  }

  async onHeartClicked (event) {
    event.preventDefault()

    if (this?.token === '') {
      window.BAO.wishlist.redirectToLogin()
      return
    }

    if (!this.hasBeenAdded) {
      const modal = this.externalEls.modal.element
      modal.activator = this
      modal.dataset.productId = this.productId.toString()
      modal.dataset.variantId = this.variantId.toString()

      return this.externalEls.modal.element.open()
    }

    this.markInactive()
    await this.removeFromWishlist()
  }

  async removeFromWishlist () {
    await window.BAO.wishlist.removeItem(this.listId, this.itemId, this?.token)

    this.listId = null
    this.itemId = null

    await window.BAO.wishlist.rerenderModal()

    this.locked = false
  }

  fetchIds () {
    // Loop all lists
    this.data.lists.every(list => {
      // Try and find the current item in the list
      const item = list.items.find(
        i => i.product_id === this.productId && i.variant_id === this.variantId,
      )

      if (item) {
        this.listId = list.id
        this.itemId = item.id
        return false
      }

      return true
    })
  }

  markActive () {
    this.classList.add('wlt-Heart-active')
  }

  markInactive () {
    this.classList.remove('wlt-Heart-active')
  }

  get active () {
    return this.classList.contains('wlt-Heart-active')
  }

  get token () {
    return window.BAO.wishlist?.token
  }

  get data () {
    return window.BAO.wishlist.data
  }

  get hasBeenAdded () {
    return this.listId && this.itemId
  }

  get parentTrigger () {
    return this.closest('[data-wishlist-heart-parent-trigger]')
  }
}

customElements.define('wishlist-heart', WishlistHeart, {
  extends: 'button',
})