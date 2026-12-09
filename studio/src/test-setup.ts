import '@testing-library/jest-dom/vitest';

if (typeof HTMLDialogElement !== 'undefined') {
  const openModalDialogs: HTMLDialogElement[] = [];

  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      if (this.hasAttribute('open')) return;
      this.setAttribute('open', '');
      openModalDialogs.push(this);
    };
  }

  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(returnValue?: string) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      if (returnValue !== undefined) {
        this.returnValue = returnValue;
      }
      const idx = openModalDialogs.lastIndexOf(this);
      if (idx !== -1) {
        openModalDialogs.splice(idx, 1);
      }
      this.dispatchEvent(new Event('close'));
    };
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const topDialog = [...openModalDialogs]
      .reverse()
      .find((d) => d.isConnected && d.hasAttribute('open'));
    if (!topDialog) return;
    const cancelEvent = new Event('cancel', { cancelable: true });
    topDialog.dispatchEvent(cancelEvent);
    if (!cancelEvent.defaultPrevented) {
      topDialog.close();
    }
  });
}
