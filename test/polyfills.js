// El jsdom de Jest no implementa showModal()/close() de <dialog> (DialogoConfirmacion los usa)
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(valor) {
    this.open = false
    if (valor !== undefined) this.returnValue = valor
    this.dispatchEvent(new Event('close'))
  }
}
